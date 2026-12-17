// The archive stays byte-identical. Only this disposable iframe copy is instrumented.
window.buildReplay=function(html,run,library,film){
 const md=run.geometry.ySign<0;
 const cuts=md?[
  ['pair(lower);','Hindwings'],['pair(upper);','Forewings'],['body();','Body and antennae'],['scales();','Wing scales']
 ]:[['hind();','Left hindwing'],['fore();','Left forewing'],['body();','Body and antennae'],['grain();','Surface texture']];
 for(const [statement,label] of cuts){
  if(html.split(statement).length!==2)throw Error('Cannot locate original drawing step: '+statement);
  const title=!md&&label.startsWith('Left ')?'(side===1?"Right":"Left")+" '+label.split(' ')[1]+'"':JSON.stringify(label);
  html=html.replace(statement,()=>statement+'window.captureLayer('+(md?'art':'canvas')+','+title+');');
 }
 const init='window.framesRGB=[];window.captureLayer=(surface,label)=>{const layer=document.createElement("canvas");layer.width=Math.min(surface.width,1920);layer.height=Math.round(surface.height*layer.width/surface.width);layer.getContext("2d").drawImage(surface,0,0,layer.width,layer.height);framesRGB.push({layer,label});};';
 html=html.replace('<script>',()=>'<script>'+init+'</script><script>');
 return html.replace('</body>',()=>'<script>'+library+'\n</script><script>window.plan='+JSON.stringify(run.geometry)+';\n'+film+'\n</script></body>');
};
