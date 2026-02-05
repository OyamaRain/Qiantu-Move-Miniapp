const { request } = require("../../utils/request");
const { switchRole } = require("../../utils/auth");

Page({
  data: {
    userInfo: {},
    defaultAvatar: "https://faust-for-myproject.oss-cn-beijing.aliyuncs.com/6792bb30-52b8-4132-85db-3b70a7bf0a9a.jpg",
    roleMap: {
      USER: "普通用户",
      MOVER: "搬家人员"
    }
  },

  handleTabBar(){
    if (this.getTabBar) {
      this.getTabBar().setData({
        active: 2
      });
    }
  },

  fetchUserInfo() {
    request({
      url: "/user/userInfo/profile"
    }).then((data) => {
      this.setData({
        userInfo: data
      });
    }).catch(err => {
      console.error("获取用户信息失败", err);
    });
  },

  onShow() {
    this.handleTabBar(),
    this.fetchUserInfo()
  },

  goOrder() {
    wx.switchTab({
      url: "/pages/order/index"
    });
  },

  goComment(){
    wx.navigateTo({
      url: '/pages/comment/index',
      fail: (err) => {
        console.error("跳转失败，请检查路径是否正确", err);
      }
    });
  },

  onSwitchToMover() {
    wx.showLoading({ title: "切换中..." });

    switchRole("MOVER")
      .then(() => {
        wx.hideLoading();
      })
      .catch(err => {
        wx.hideLoading();
        wx.showToast({
          title: err || "切换失败",
          icon: "none"
        });
      });
  },

  onSwitchToUser() {
    wx.showLoading({ title: "切换中..." });

    switchRole("USER")
      .then(() => {
        wx.hideLoading();
      })
      .catch(err => {
        wx.hideLoading();
        wx.showToast({
          title: err || "切换失败",
          icon: "none"
        });
      });
  },

  goAbout(){
    wx.navigateTo({
      url: '/pages/about/index',
      fail: (err) => {
        console.error("跳转失败，请检查路径是否正确", err);
      }
    });
  },

  goApply(){
    wx.navigateTo({
      url: '/pages/apply/index',
      fail: (err) => {
        console.error("跳转失败，请检查路径是否正确", err);
      }
    });
  },
});
