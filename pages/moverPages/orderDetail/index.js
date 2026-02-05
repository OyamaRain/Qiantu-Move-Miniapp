// pages/moverPages/orderDetail/index.js
const { request } = require('../../../utils/request.js'); // 请根据你实际的项目结构调整路径

Page({
  data: {
    orderInfo: {}, // 存储订单详情数据
    statusMap: {
      '0': '未支付',
      '1': '已支付',
      '2': '待接单',
      '3': '已接单',
      '4': '已完成',
      '5': '已取消'
    }
  },

  onLoad(options) {
    const { orderId } = options;
    if (orderId) {
      this.getOrderDetail(orderId);
    }
  },

  // 调用接口获取数据
  async getOrderDetail(orderId) {
    try {
      const res = await request({
        url: `/mover/order/${orderId}/details`,
        method: 'GET'
      });
      this.setData({
        orderInfo: res
      });
    } catch (err) {
      wx.showToast({
        title: err || '加载失败',
        icon: 'none'
      });
    }
  }
})