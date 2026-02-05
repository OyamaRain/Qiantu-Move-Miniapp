// pages/personalInfo/index.js
const { request } = require('../../../utils/request.js'); // 请确保路径指向你的 request.js

Page({
  data: {
    userInfo: null, // 存储从后端获取的个人信息
  },

  onLoad() {
    this.getUserProfile();
  },

  // 调用接口获取个人信息
  async getUserProfile() {
    try {
      const res = await request({
        url: '/mover/moverInfo/profile',
        method: 'GET'
      });
      this.setData({
        userInfo: res
      });
    } catch (err) {
      wx.showToast({
        title: err || '加载个人信息失败',
        icon: 'none'
      });
    }
  }

});