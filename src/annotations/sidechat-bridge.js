/** Only decorate existing Better Sidebar replies for annotation display and navigation. */
export function createSidechatBridge(ctx, decorateAssistant) {
  ctx.inject?.(['betterSidebar'], scope => {
    const sidebar = scope.get('betterSidebar');
    if (typeof sidebar?.registerSidechatAssistantDecorator !== 'function') return;
    scope.effect(() => sidebar.registerSidechatAssistantDecorator('lhg-annotations', decorateAssistant));
  });
}
