const test=require("node:test"),assert=require("node:assert");
test("link check: finds outside links and judges the answer",async()=>{
 const {linksIn,judge,missingPages}=await import("../scripts/check-links.mjs");
 assert.deepEqual(linksIn('<a href="https://a.example/x?b=1&amp;c=2">x</a> url:"https://b.example" <a href="about.html">y</a> <link href="https://fonts.gstatic.com">'),["https://a.example/x?b=1&c=2","https://b.example"]);
 const pages={"a.html":'<i id="x"></i><a href="b.html#y">1</a><a href="b.html#z">2</a><a href="gone.html">3</a><a href="#x">4</a>',"b.html":'<i id="y"></i>'};
 assert.deepEqual(missingPages(pages,f=>f in pages),["b.html#z in a.html","gone.html in a.html"]);
 assert.equal(judge({status:200}),"ok");
 assert.equal(judge({status:404}),"broken");
 assert.equal(judge({status:0,code:"ENOTFOUND"}),"broken");
 assert.equal(judge({status:403}),"unsure");
 assert.equal(judge({status:0,code:"TimeoutError"}),"unsure");
});
