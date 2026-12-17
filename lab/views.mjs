export const views=[[320,720],[390,844],[768,1024],[1024,768],[1280,840],[1440,900],[1920,1080]];
export function offline(context){
 return Promise.all([
  context.route('**/*',r=>r.abort()),
  context.routeWebSocket(/.*/,s=>s.close())
 ]);
}
