const { request } = require('../../../utils/request.js');

Page({
  data: {
    commentList: [],
    page: 1,
    pageSize: 10,
    isFinished: false, // 是否加载完毕
    loading: false
  },

  onLoad() {
    this.fetchCommentList();
  },

  // 下拉刷新
  onPullDownRefresh() {
    this.setData({
      commentList: [],
      page: 1,
      isFinished: false
    }, () => {
      this.fetchCommentList().then(() => wx.stopPullDownRefresh());
    });
  },

  // 上拉触底加载更多
  onReachBottom() {
    if (!this.data.isFinished && !this.data.loading) {
      this.fetchCommentList();
    }
  },

  async fetchCommentList() {
    this.setData({ loading: true });
    try {
      const res = await request({
        url: '/mover/moverInfo/comments',
        method: 'GET',
        data: {
          page: this.data.page,
          pageSize: this.data.pageSize
        }
      });

      const records = res.records || [];
      const isFinished = records.length < this.data.pageSize;

      this.setData({
        commentList: [...this.data.commentList, ...records],
        page: this.data.page + 1,
        isFinished: isFinished
      });
    } catch (err) {
      wx.showToast({ title: err || '加载评价失败', icon: 'none' });
    } finally {
      this.setData({ loading: false });
    }
  }
});