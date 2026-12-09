//! Pipelined, checked reads of a companion's setBytesForApp object. No heap or
//! firmware-specific transfer API: at most four of the SDK's eight RPC slots.
#[link(wasm_import_module = "mira")]
extern "C" {
    fn ble_request(method:i32, payload:*const u8, len:i32)->i32;
    fn ble_response_len(id:i32)->i32;
    fn ble_response_read(id:i32, output:*mut u8, cap:i32)->i32;
}
const CHUNK:usize=376;
#[derive(Clone,Copy)]
struct Slot { request:i32, object:u32, offset:usize, age:u32, attempts:u8, needed:bool }
impl Slot { const EMPTY:Self=Self{request:0,object:0,offset:0,age:0,attempts:0,needed:false}; }
pub struct Reader {
    id:u32,total:usize,hash:u32,next:usize,hashed:usize,checksum:u32,
    received:[u32;6],slots:[Slot;4],active:bool,
}
impl Reader {
    pub const fn new()->Self {Self{id:0,total:0,hash:0,next:0,hashed:0,checksum:2166136261,
        received:[0;6],slots:[Slot::EMPTY;4],active:false}}
    pub fn cancel(&mut self) {
        self.active=false;
        // Keep in-flight IDs until drained: abandoning them would occupy SDK
        // slots until the firmware timeout, starving the next transfer.
        for slot in &mut self.slots {slot.needed=false;}
    }
    pub fn start(&mut self,id:u32,total:usize,hash:u32)->bool {
        self.cancel();
        if id==0 || total==0 || total>65536 {return false;}
        self.id=id;self.total=total;self.hash=hash;self.next=0;self.hashed=0;
        self.checksum=2166136261;self.received=[0;6];self.active=true;true
    }
    pub unsafe fn tick(&mut self,elapsed:u32,out:&mut[u8])->Result<bool,()> {
        if self.active && out.len()<self.total {self.cancel();return Err(());}
        let mut failed=false;
        for slot in &mut self.slots {
            if slot.request>0 {
                slot.age=slot.age.saturating_add(elapsed);
                let available=ble_response_len(slot.request);
                if available>=0 {
                    let mut b=[0u8;384];
                    let n=ble_response_read(slot.request,b.as_mut_ptr(),384);slot.request=0;
                    if self.active && slot.needed && slot.object==self.id {
                        let count=(self.total-slot.offset).min(CHUNK);
                        let good=n==(8+count) as i32
                            && u32::from_le_bytes(b[..4].try_into().unwrap())==self.id
                            && u32::from_le_bytes(b[4..8].try_into().unwrap()) as usize==slot.offset;
                        if good {
                            out[slot.offset..slot.offset+count].copy_from_slice(&b[8..8+count]);
                            let index=slot.offset/CHUNK;self.received[index/32]|=1<<(index%32);
                            slot.needed=false;
                        } else if slot.attempts>=3 {failed=true;}
                    }
                } else if available != -1 || slot.age>=8000 {
                    slot.request=0;
                    if self.active && slot.needed && slot.object==self.id && slot.attempts>=3 {failed=true;}
                }
            }
            if self.active && slot.request<=0 && !failed {
                if !slot.needed {
                    if self.next>=self.total {continue;}
                    slot.object=self.id;slot.offset=self.next;self.next+=CHUNK;
                    slot.attempts=0;slot.needed=true;
                }
                let mut request=[0u8;8];request[..4].copy_from_slice(&self.id.to_le_bytes());
                request[4..].copy_from_slice(&(slot.offset as u32).to_le_bytes());
                slot.request=ble_request(0x0062,request.as_ptr(),8);slot.age=0;
                if slot.request>0 {slot.attempts+=1;}
            }
        }
        if failed {self.cancel();return Err(());}
        if !self.active {return Ok(false);}
        // Hash only a bounded contiguous prefix. Out-of-order responses cannot
        // change checksum order or make missing bytes appear complete.
        for _ in 0..4 {
            if self.hashed==self.total {break;}
            let index=self.hashed/CHUNK;
            if self.received[index/32] & (1<<(index%32))==0 {break;}
            let end=(self.hashed+CHUNK).min(self.total);
            for byte in &out[self.hashed..end] {self.checksum=(self.checksum^(*byte as u32)).wrapping_mul(16777619);}
            self.hashed=end;
        }
        if self.hashed==self.total {
            self.active=false;
            if self.checksum!=self.hash {return Err(());}
            return Ok(true);
        }
        Ok(false)
    }
}
