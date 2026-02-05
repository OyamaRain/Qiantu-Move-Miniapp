Component({
  data: {
    active: 0,
    list: [
      "/pages/home/index",
      "/pages/order/index",
      "/pages/mine/index"
    ]
  },

  methods: {
    onChange(event) {
      const index = event.detail;
      this.setData({ active: index });
      wx.switchTab({
        url: this.data.list[index]
      });
    }
  }
});
