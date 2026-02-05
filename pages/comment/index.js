const { request } = require('../../utils/request.js');

Page({
  data: {
    commentList: []
  },

  onLoad() {
    this.loadCommentList();
  },

  async loadCommentList() {
    try {
      const res = await request({
        url: '/user/userInfo/comments',
        method: 'GET'
      });
      // res 已经是 res.data.data (PageResult)，包含 records 数组
      this.setData({
        commentList: res.records 
      });
    } catch (err) {
      wx.showToast({
        title: '获取评价失败',
        icon: 'none'
      });
    }
  },

// index.js (评价列表页)
goToDetail(e) {
  // 1. 获取 WXML 中 data-id 传来的订单 ID
  const id = e.currentTarget.dataset.id;

  if (id) {
    wx.navigateTo({
      // 2. 确保路径与 app.json 一致，且前面有斜杠
      url: `/pages/commentDetail/index?id=${id}`,
      success: () => {
        console.log('跳转成功');
      },
      fail: (err) => {
        console.error('跳转失败原因:', err);
        wx.showToast({ title: '页面路径不存在', icon: 'none' });
      }
    });
  } else {
    wx.showToast({ title: '参数缺失', icon: 'none' });
  }
}
});