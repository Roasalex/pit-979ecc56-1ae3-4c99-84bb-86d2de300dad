//! Buffered text for local paging, scrolling and incremental updates. Content loads in
//! the background; input never waits on a phone navigation command.
// every app that compiles this module uses a subset of it, so per-app dead code is expected.
#![allow(dead_code)]
#[link(wasm_import_module = "mira")]
extern "C" {
    fn ble_request(method: i32, payload: *const u8, size: i32) -> i32;
    fn ble_response_len(id: i32) -> i32;
    fn ble_response_read(id: i32, out: *mut u8, capacity: i32) -> i32;
}
const CAPACITY: usize = 6144;
struct Section {
    bytes: [u8; CAPACITY],
    starts: [u16; 129],
    first: u32,
    count: usize,
    indexed: usize,
}
impl Section {
    const fn new() -> Self {
        Self {
            bytes: [0; CAPACITY],
            starts: [0; 129],
            first: 0,
            count: 0,
            indexed: 0,
        }
    }
    fn contains(&self, page: u32) -> bool {
        page >= self.first && page - self.first < self.count as u32
    }
    fn trim_before(&mut self, page: u32) {
        let remove = page.saturating_sub(self.first).min(self.count as u32) as usize;
        if remove == 0 { return; }
        let offset = self.starts[remove] as usize;
        let end = self.starts[self.count] as usize;
        self.bytes.copy_within(offset..end, 0);
        self.count -= remove;
        for i in 0..=self.count {
            self.starts[i] = self.starts[i + remove] - offset as u16;
        }
        self.first += remove as u32;
        self.indexed = self.count;
    }
    // Index only the newly received bytes. Validating a full 6 KiB section
    // in its final callback creates an avoidable input-latency spike.
    fn index(&mut self, offset: usize, end: usize, count: usize, complete: bool) -> bool {
        if offset == 0 {
            self.indexed = 0;
            self.starts[0] = 0;
        }
        for i in offset..end {
            if self.bytes[i] == 0 {
                if self.indexed >= count
                    || core::str::from_utf8(&self.bytes[self.starts[self.indexed] as usize..i])
                        .is_err()
                {
                    return false;
                }
                self.indexed += 1;
                self.starts[self.indexed] = (i + 1) as u16;
            }
        }
        if complete {
            if self.indexed != count || self.starts[self.indexed] as usize != end {
                return false;
            }
        }
        // publish complete rows from each packet, without waiting for the bank.
        self.count = self.indexed;
        true
    }
}
pub struct Reader<const METHOD: i32> {
    sections: [Section; 2],
    pub session: u32,
    pub page: u32,
    pub count: u32,
    visible: u32,
    backwards: bool,
    active: usize,
    loading: usize,
    target: u32,
    request_session: u32,
    request_backwards: bool,
    offset: usize,
    total: usize,
    section_count: usize,
    pending: i32,
    age: u32,
    retry: u32,
    compact_windows: bool,
    pub failed: bool,
}
fn u32_at(bytes: &[u8], offset: usize) -> u32 {
    u32::from_le_bytes(bytes[offset..offset + 4].try_into().unwrap())
}
fn u16_at(bytes: &[u8], offset: usize) -> usize {
    u16::from_le_bytes(bytes[offset..offset + 2].try_into().unwrap()) as usize
}
impl<const METHOD: i32> Reader<METHOD> {
    pub fn retain_lines(&mut self, count: u32) {
        self.visible = count;
    }
    pub fn direction(&mut self, backwards: bool) {
        self.backwards = backwards;
        self.retry = 0;
    }
    pub const fn new() -> Self {
        Self {
            sections: [Section::new(), Section::new()],
            session: 0,
            page: 0,
            count: 0,
            visible: 0,
            backwards: false,
            active: 0,
            loading: 0,
            target: 0,
            request_session: 0,
            request_backwards: false,
            offset: 0,
            total: 0,
            section_count: 0,
            pending: 0,
            age: 0,
            retry: 0,
            compact_windows: false,
            failed: false,
        }
    }
    pub fn open(&mut self, session: u32, page: u32, count: u32) {
        self.revise(session, page, count, 0, 0);
    }
    // revision metadata keeps unchanged rows cached across streamed replies.
    // A missed revision or a different document simply starts with an empty cache.
    pub fn revise(&mut self, session: u32, page: u32, count: u32, base: u32, unchanged: u32) {
        if self.session == session { return; }
        let unchanged = if base == self.session { unchanged.min(count) } else { 0 };
        self.session = session;
        self.count = count;
        self.page = page.min(count.saturating_sub(1));
        self.backwards = false;
        for section in &mut self.sections {
            section.count = section.count.min(unchanged.saturating_sub(section.first) as usize);
        }
        // Coalesce adjacent retained prefixes so one bank is free for new rows.
        let (left, right) = self.sections.split_at_mut(1);
        let (first, second) = if left[0].first < right[0].first {
            (&mut left[0], &mut right[0])
        } else { (&mut right[0], &mut left[0]) };
        let bytes = first.starts[first.count] as usize;
        let extra = second.starts[second.count] as usize;
        if first.count > 0 && second.count > 0
            && first.first + first.count as u32 == second.first
            && first.count + second.count <= 128 && bytes + extra <= CAPACITY {
            first.bytes[bytes..bytes + extra].copy_from_slice(&second.bytes[..extra]);
            for i in 1..=second.count { first.starts[first.count + i] = (bytes + second.starts[i] as usize) as u16; }
            first.count += second.count;
            second.count = 0;
        }
        self.active = if self.sections[0].contains(self.page) { 0 } else { 1 };
        self.offset = 0;
        self.total = 0;
        self.failed = false;
        self.retry = 0;
        // Drain outstanding replies, but only their original session may accept them.
    }
    pub fn idle(&self) -> bool { self.pending <= 0 && self.total == 0 }
    pub fn turn(&mut self, backwards: bool) -> bool {
        let next = if backwards {
            self.page.saturating_sub(1)
        } else {
            self.page
                .saturating_add(1)
                .min(self.count.saturating_sub(1))
        };
        if next == self.page {
            return false;
        }
        self.page = next;
        self.backwards = backwards;
        self.retry = 0;
        if self.sections[1 - self.active].contains(next) {
            self.active = 1 - self.active;
        }
        true
    }
    pub fn text(&self) -> Option<&[u8]> {
        self.text_at(self.page)
    }
    pub fn has_range(&self, start: u32, end: u32) -> bool {
        (start..end.min(self.count)).all(|i| self.text_at(i).is_some())
    }
    /// Prepare a bounded scroll corridor while its previous drawing stays retained.
    /// Incoming packets keep their bank unchanged until the transfer completes.
    pub fn prepare_window(&mut self, start: u32, end: u32) {
        self.compact_windows = true;
        let start = start.min(self.count.saturating_sub(1));
        self.seek(start);
        self.retain_lines(end.min(self.count).saturating_sub(start));
        self.compact_window();
    }
    fn compact_window(&mut self) {
        if !self.compact_windows || !self.idle()
            || self.has_range(self.page, self.page.saturating_add(self.visible.max(1))) { return; }
        let end = self.page.saturating_add(self.visible.max(1)).min(self.count);
        if self.sections.iter().any(|s| s.count == 0 || self.page >= s.first + s.count as u32
            || s.first >= end) { return; }
        // Burst scrolling must not reload the same trailing bank forever
        // when large rows straddle both banks. Pack the retained window from its
        // leading edge, leaving the next request aligned with the rows it needs.
        // Keep warm surplus rows while the window is ready; otherwise every
        // backwards swipe would refetch the prefix that was just discarded.
        // Move bytes in place so the reader adds no section-sized stack buffer.
        for section in &mut self.sections { section.trim_before(self.page); }
        let first_index = if self.sections[0].count > 0 && (self.sections[1].count == 0
            || self.sections[0].first <= self.sections[1].first) { 0 } else { 1 };
        let (left, right) = self.sections.split_at_mut(1);
        let (first, second) = if first_index == 0 { (&mut left[0], &mut right[0]) }
            else { (&mut right[0], &mut left[0]) };
        if first.count > 0 && second.count > 0 {
            second.trim_before(first.first + first.count as u32);
            if first.first + first.count as u32 == second.first {
                let bytes = first.starts[first.count] as usize;
                let mut moved = 0;
                while moved < second.count && first.count + moved < 128
                    && bytes + second.starts[moved + 1] as usize <= CAPACITY { moved += 1; }
                if moved > 0 {
                    let extra = second.starts[moved] as usize;
                    first.bytes[bytes..bytes + extra].copy_from_slice(&second.bytes[..extra]);
                    for i in 1..=moved {
                        first.starts[first.count + i] = (bytes + second.starts[i] as usize) as u16;
                    }
                    first.count += moved;
                    first.indexed = first.count;
                    second.trim_before(second.first + moved as u32);
                }
            }
        }
        self.active = if self.sections[0].contains(self.page) { 0 }
            else if self.sections[1].contains(self.page) { 1 } else { first_index };
    }
    pub fn seek(&mut self, page: u32) -> bool {
        let next = page.min(self.count.saturating_sub(1));
        if next == self.page {
            return false;
        }
        self.backwards = next < self.page;
        self.page = next;
        self.retry = 0;
        if self.sections[1 - self.active].contains(next) {
            self.active = 1 - self.active;
        }
        true
    }
    pub fn text_at(&self, page: u32) -> Option<&[u8]> {
        self.sections.iter().find(|s| s.contains(page)).map(|s| {
            let index = (page - s.first) as usize;
            &s.bytes[s.starts[index] as usize..s.starts[index + 1] as usize - 1]
        })
    }
    fn fail(&mut self) {
        self.sections[self.loading].count = 0;
        self.pending = 0;
        self.offset = 0;
        self.total = 0;
        self.retry = 1000;
        self.failed = true;
    }
    fn accept(&mut self, bytes: &[u8]) -> bool {
        if bytes.len() <= 14 || u32_at(bytes, 0) != self.session {
            return false;
        }
        let first = u32_at(bytes, 4);
        let count = u16_at(bytes, 8);
        let offset = u16_at(bytes, 10);
        let total = u16_at(bytes, 12);
        if count == 0
            || count > 128
            || total == 0
            || total > CAPACITY
            || offset != self.offset
            || offset + bytes.len() - 14 > total
            || first >= self.count
            || count as u32 > self.count - first
            || self.target < first
            || self.target - first >= count as u32
        {
            return false;
        }
        let section = &mut self.sections[self.loading];
        if offset == 0 {
            section.first = first;
            self.total = total;
            self.section_count = count;
        } else if section.first != first || self.total != total || self.section_count != count {
            return false;
        }
        let end = offset + bytes.len() - 14;
        section.bytes[offset..end].copy_from_slice(&bytes[14..]);
        self.offset = end;
        if !section.index(offset, end, count, end == total) {
            return false;
        }
        if end == total {
            if section.contains(self.page) {
                self.active = self.loading;
            }
            self.offset = 0;
            self.total = 0;
        }
        true
    }
    pub unsafe fn tick(&mut self, ms: u32) -> bool {
        self.tick_with::<384>(ms, 3000, ble_request, ble_response_len, ble_response_read)
    }
    pub unsafe fn tick_with<const RESPONSE: usize>(&mut self, ms: u32, timeout_ms: u32,
        ble_request: unsafe extern "C" fn(i32,*const u8,i32)->i32,
        ble_response_len: unsafe extern "C" fn(i32)->i32,
        ble_response_read: unsafe extern "C" fn(i32,*mut u8,i32)->i32) -> bool {
        let was_ready = self.text().is_some();
        let was_failed = self.failed;
        let mut changed = false;
        self.retry = self.retry.saturating_sub(ms);
        if self.pending > 0 {
            self.age = self.age.saturating_add(ms);
            let n = ble_response_len(self.pending);
            if n >= 0 {
                let mut out = [0; RESPONSE];
                let n = ble_response_read(self.pending, out.as_mut_ptr(), RESPONSE as i32);
                self.pending = 0;
                if self.request_session == self.session {
                    if n < 0 || n > RESPONSE as i32 || !self.accept(&out[..n as usize]) {
                        self.fail();
                    } else {
                        self.failed = false;
                        changed = true;
                    }
                }
            } else if n != -1 || self.age >= timeout_ms {
                self.fail();
            }
        }
        // The last packet can finish and start the next request in this same
        // tick; compact here too, before its bank is selected for replacement.
        self.compact_window();
        if self.session != 0 && self.count > 0 && self.pending <= 0 && self.retry == 0 {
            if self.total == 0 {
                let end = self.page.saturating_add(self.visible.max(1)).min(self.count);
                // Fill holes in the viewport first (including a changed suffix).
                let missing = (self.page..end).find(|&row| self.text_at(row).is_none());
                let active = &self.sections[self.active];
                let target = missing.or_else(|| {
                    if self.backwards { active.first.checked_sub(1) }
                    else {
                        let next = active.first + active.count as u32;
                        if next < self.count { Some(next) } else { None }
                    }
                });
                if let Some(mut target) = target {
                    if !self.sections.iter().any(|s| s.contains(target)) {
                        let overlaps = |s: &Section| s.count > 0 && self.page < s.first + s.count as u32 && s.first < end;
                        let spare = (0..2).find(|&i| !overlaps(&self.sections[i]));
                        if missing.is_some() || spare.is_some() {
                            self.loading = spare.unwrap_or(1 - self.active);
                            // Large rows may keep both banks in view. Reload only the
                            // trailing bank, preserving the bank at the viewport edge.
                            if spare.is_none() { target = target.min(self.sections[self.loading].first); }
                            self.sections[self.loading].count = 0;
                            self.target = target;
                            self.request_backwards = missing.is_none() && self.backwards;
                            self.offset = 0;
                            self.total = 1;
                        }
                    }
                }
            }

            if self.total > 0 {
                let mut request = [0; 11];
                request[..4].copy_from_slice(&self.session.to_le_bytes());
                request[4..8].copy_from_slice(&self.target.to_le_bytes());
                request[8] = self.request_backwards as u8;
                request[9..11].copy_from_slice(&(self.offset as u16).to_le_bytes());
                self.request_session = self.session;
                self.age = 0;
                self.pending = ble_request(METHOD, request.as_ptr(), 11);
                // A package transport returns zero while its outgoing slot is
                // busy. Keep the section and retry next tick, without reporting
                // a broken connection or backing off for a second.
                if self.pending < 0 {
                    self.fail();
                }
            }
        }
        changed || was_ready != self.text().is_some() || was_failed != self.failed
    }
}
