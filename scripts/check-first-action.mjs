import assert from "node:assert/strict";
const {chromium,webkit,firefox} = await import(process.env.JSTNEX_PLAYWRIGHT_MODULE || "playwright");
const base = process.env.JSTNEX_TEST_URL || "http://127.0.0.1:3381";
for (const engine of [chromium,webkit,firefox]) {
  const browser = await engine.launch(engine===chromium ? {channel:"chrome",chromiumSandbox:true} :
    engine===firefox ? {firefoxUserPrefs:{"network.proxy.type":0}} : {});
  try {
    const page=await browser.newPage();
    page.setDefaultTimeout(12000);
    const errors=[];
    page.on("pageerror",e=>errors.push(e.message));
    let release;
    const gate=new Promise(resolve=>{release=resolve});
    await page.route("**/*",async route=>{
      if (route.request().resourceType()==="script") await gate;
      await route.continue();
    });
    const open=page.locator(".lookup-open");
    const modal=page.locator(".trade-lookup");
    try {
      await page.goto(base,{waitUntil:"commit"});
      await open.waitFor();
      if (await open.isEnabled()) {
        await open.click();
        assert.ok(await modal.isVisible(),"Enabled search button ignored its first click before hydration");
      }
      for(const selector of [".lookup-open",".port-zoom",".tide-switch"])
        assert.ok(await page.locator(selector).isDisabled(),selector);
    } finally { release(); }
    await open.click();
    await modal.waitFor();
    assert.ok(await modal.locator("input[type=search]").evaluate(el=>el===document.activeElement));
    // Reopen in the same task, before the queued native close event can fire.
    for (let i=0; i<10; i++) {
      await modal.locator("input[type=search]").fill("old query");
      await modal.evaluate((el, shortcut)=>{
        el.close();
        if (shortcut) window.dispatchEvent(new KeyboardEvent("keydown",{key:"k",ctrlKey:true}));
        else document.querySelector(".lookup-open").click();
      },i%2===0);
      await page.waitForFunction(()=>{
        const field=document.querySelector(".trade-lookup[open] input[type=search]");
        return field && !field.value && field===document.activeElement;
      });
    }
    for (let i=0; i<5; i++) {
      await page.keyboard.press("Escape");
      await page.keyboard.press("Control+k");
      await modal.waitFor();
      assert.ok(await modal.locator("input[type=search]").evaluate(el=>el===document.activeElement));
    }
    console.log(engine.name(),"15 immediate reopens passed");
    await page.keyboard.press("Escape");
    await modal.waitFor({state:"hidden"});
    await page.locator(".tide-switch").click();
    await page.waitForSelector('.tide-switch[data-paused=true]');
    const frame=page.locator(".cycle-controls input");
    const paused=await frame.inputValue();
    await page.locator(".port-zoom").click();
    await page.waitForFunction(()=>document.querySelector(".harbor-stage img").getBoundingClientRect().width >
      2*document.querySelector(".port-window").clientWidth);
    assert.equal(await frame.inputValue(),paused);
    await page.locator(".port-zoom").click();
    await page.waitForFunction(()=>document.querySelector(".harbor-stage img").getBoundingClientRect().width <
      1.1*document.querySelector(".port-window").clientWidth);
    assert.deepEqual(errors,[]);
    console.log(engine.name(),"slow startup, first enabled click, focus, pause, zoom and restore passed");
  } finally { await browser.close(); }
}
