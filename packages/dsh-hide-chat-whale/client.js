window.__ModuleLoader__.load({
  id: '@agou/dsh-hide-chat-whale',
  factory() {
    function FrameWithoutWhale({ children }) {
      return children;
    }

    return {
      inject: ['slots'],
      apply(ctx) {
        ctx.slots.inject('conversation.hero.frame', () => ctx.slots.register({
          name: 'conversation.hero.frame',
          id: 'pixel-whale',
          // Lower priorities win within a layer id. The built-in layer uses 0.
          priority: -10,
        }, FrameWithoutWhale));
      },
    };
  },
});
