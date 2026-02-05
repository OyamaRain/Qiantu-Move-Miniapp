const { request } = require("./request");

/**
 * 切换身份
 * @param {string} role USER | MOVER
 */
function switchRole(role) {
  return request({
    url: "/user/auth/switch",
    method: "POST",
    data: { role }
  }).then(res => {
    // 1️⃣ 保存新 token
    wx.setStorageSync("token", res.token);

    // 2️⃣ 清空页面栈，防止身份串页
    if (role === "MOVER") {
      wx.reLaunch({
        url: "/pages/moverPages/home/index"
      });
    } else {
      wx.reLaunch({
        url: "/pages//home/index"
      });
    }
  });
}

module.exports = {
  switchRole
};
