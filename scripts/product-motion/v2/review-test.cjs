const {launch}=require('./benchmark.cjs');
const assert=require('node:assert/strict');
const path=require('path');
(async()=>{let b=await launch();try{
 let p=await b.newPage({viewport:{width:1200,height:940}});
 p.on('pageerror',err=>console.log('Error',err.message));p.setDefaultTimeout(4000);
 await p.goto(require('url').pathToFileURL(path.resolve('Hamdan Awards V2.html')).href);
 await p.locator('#toggle').click();await p.waitForTimeout(1040);
 await p.locator('#toggle').click();
 await p.screenshot({path:'work/v2/review-wide.png'});
 await p.locator('#phone').click();await p.waitForTimeout(200);
 await p.locator('#ar').click();await p.waitForTimeout(100);
 await p.locator('[data-t="5380"]').click();
 await p.setViewportSize({width:390,height:844});await p.waitForTimeout(200);
 await p.screenshot({path:'work/v2/review-phone.png'});
 assert.equal(await p.locator('#time').inputValue(),'5380');
 await p.locator('#restart').click();assert.equal(await p.locator('#time').inputValue(),'0');
 await p.locator('#toggle').click();await p.waitForTimeout(12000);
 assert.equal(await p.locator('#toggle').textContent(),'Replay');
 console.log('Offline artwork, toggle, playback, pause, chapters and reset passed');
}finally{await b.close()}})()
