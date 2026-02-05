const { request } = require('./utils/request'); // 请根据实际路径调整

App({
  onLaunch() {
    const token = wx.getStorageSync("token");
    if (!token) {
      this.login();
    }
  },

  async login() {
    try {
      // 1. 获取微信临时登录凭证 code
      const { code } = await new Promise((resolve, reject) => {
        wx.login({
          success: resolve,
          fail: reject
        });
      });

      if (!code) throw new Error("获取code失败");

      // 2. 使用封装好的 request 发送登录请求
      // 注意：request 内部会自动拼接 BASE_URL 并处理 code === 1 的逻辑
      const data = await request({
        url: "/user/auth/login",
        method: "POST",
        data: { code }
      });

      // 3. 登录成功处理
      // 这里的 data 对应的是后端返回的 res.data.data
      if (data && data.token) {
        wx.setStorageSync("token", data.token);
        console.log("登录成功，Token已更新");

        // 4. 加入提示弹窗
        wx.showToast({
          title: '微信登录成功',
          icon: 'success',
          duration: 2000
        });
      }

    } catch (err) {
      // 这里的 err 对应的是 request.js 中 reject 的 res.data.msg
      console.error("登录异常：", err);
      wx.showToast({
        title: err || '登录失败',
        icon: 'none'
      });
    }
  }
});