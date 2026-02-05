const { request } = require('../../../utils/request.js');

Page({
  data: {
    toBeResponse: 0,
    ongoing: 0,
    weatherTips: "今日有雨，搬运注意家具防水",
    temp: "15",
    condition: "阴转小雨"
  },

  // 页面每次显示时刷新数据
  onShow() {
    this.fetchOrderStatistics();
  },

  // 获取订单统计数据
  async fetchOrderStatistics() {
    try {
      // 1. 获取待接单数量
      const resWait = await request({
        url: '/mover/moverInfo/orders/toBeResponse',
        method: 'GET'
      });
      
      // 2. 获取进行中订单数量
      const resOngoing = await request({
        url: '/mover/moverInfo/orders/ongoing',
        method: 'GET'
      });

      // 更新页面数据
      this.setData({
        toBeResponse: resWait.toBeResponse,
        ongoing: resOngoing.ongoing
      });
    } catch (err) {
      console.error('获取订单统计失败:', err);
    }
  },

  goOrders() {
    wx.navigateTo({
      url: '/pages/moverPages/order/index'
    })
  },

  goComment() {
    wx.navigateTo({
      url: '/pages/moverPages/comment/index'
    })
  },

  goMine() {
    wx.navigateTo({
      url: '/pages/moverPages/mine/index'
    })
  }
})