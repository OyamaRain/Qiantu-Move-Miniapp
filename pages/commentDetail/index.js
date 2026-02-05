// pages/commentDetail/index.js
const { request } = require('../../utils/request.js');

Page({
  data: {
    comment: null
  },

  onLoad(options) {
    const id = options.orderId || options.id;
    if (id) {
      this.loadAllData(id);
    }
  },

  async loadAllData(orderId) {
    wx.showLoading({ title: '加载中...' });

    // 1. 先请求核心评价数据 (CommentVO)
    try {
      const commentRes = await request({
        url: `/user/userInfo/comments/${orderId}`,
        method: 'GET'
      });
      
      this.setData({ comment: commentRes });

    } catch (err) {
      console.error('核心评价详情获取失败:', err);
      wx.showToast({ title: '评价内容不存在', icon: 'none' });
    } finally {
      wx.hideLoading();
    }
  }
});