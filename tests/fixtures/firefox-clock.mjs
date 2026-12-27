import {firefox} from 'playwright';
const browser=await firefox.launch();
try {
  const page=await browser.newPage();
  console.log('Firefox',browser.version());
  page.on('console',message=>console.log(message.text()));
  await page.setContent('<button>Start</button>');
  await page.evaluate(()=>{
    document.querySelector('button').onclick=()=>{
      const ctx=new AudioContext({sampleRate:48000}), tone=ctx.createOscillator(), dest=ctx.createMediaStreamDestination();
      tone.connect(dest); tone.start();
      const recorder=new MediaRecorder(dest.stream,{mimeType:'audio/ogg;codecs=opus'});
      const state=window.observed={resumed:false,chunks:0};
      recorder.ondataavailable=event=>{if(event.data.size)state.chunks++};
      recorder.start(100);
      ctx.resume().then(()=>{state.resumed=true},error=>{state.error=String(error)});
      window.measure=()=>({...state,clock:ctx.currentTime,context:ctx.state});
    }
  });
  await page.click('button');
  await page.waitForTimeout(3000);
  const state=await page.evaluate(()=>window.measure());
  console.log(JSON.stringify(state));
  if(!state.resumed||!state.clock||!state.chunks)process.exitCode=1;
} finally { await browser.close(); }
