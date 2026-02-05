Page({

  handleTabBar(){
    if (this.getTabBar) {
      this.getTabBar().setData({
        active: 0
      });
    }
  },

  goAllServiceItem(){
    wx.navigateTo({
      url: '/pages/serviceItem/index',
      fail: (err) => {
        console.error("跳转失败,请检查路径是否正确", err);
      }
    });
  },

  goCreateOrder(){
    wx.navigateTo({
      url: '/pages/createOrder/index',
      fail: (err) => {
        console.error("跳转失败,请检查路径是否正确", err);
      }
    });
  },

  onShow() {
    this.handleTabBar()
  }
});