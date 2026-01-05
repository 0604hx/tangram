/**
 * @callback SetUserFunc
 * @param {Number} x
 * @param {Number} y
 *
 * @callback getPieces
 * @returns {Array<Piece>}
 *
 * @typedef {Object} Env
 * @property {Boolean} running 是否在运行中
 * @property {Number} mode 七巧板模式（0=经典，1=现代）
 * @property {Number} windowWidth 窗口总宽
 * @property {Number} windowHeight 窗口总高
 * @property {Number} pxr 像素比
 * @property {Number} width 棋盘宽度（最大500）
 * @property {Number} topX 棋盘左上角顶点 x 坐标
 * @property {Number} topY 棋盘左上角顶点 y 坐标
 * @property {Array<Sprite>} sprites 元素合集
 * @property {Array<String>} colors 板块颜色
 * @property {Boolean} dark 板块采用暗黑模式渲染
 * @property {String} selected 当前选中的元素ID
 * @property {Number} moving 当前是否在移动元素
 * @property {Number} touching 当前是否在按住屏幕
 * @property {Number} userX 用户触摸的点X
 * @property {Number} userY 用户触摸的点Y
 * @property {Boolean} debug 调试模式
 * @property {SetUserFunc} setUser 设置用户坐标
 * @property {Boolean} editMode 是否处于编辑模式
 * @property {getPieces} getPieces
 *
 *
 * @typedef {Object} Marker
 * @property {Number} index 七巧板编号
 * @property {Number} x 原点X
 * @property {Number} y 原点Y
 * @property {Number} rotate 旋转角度
 * @property {Boolean} flip 是否旋转
 * @property {Number} color 背景颜色
 *
 * @typedef {Object} SVGPath
 * @property {String} fill 填充颜色
 * @property {String} data SVG 路径
 *
 * @typedef {Object} Graph
 * @property {String} id
 * @property {String} name
 * @property {Number} mode 模式
 * @property {Array<Marker>} pieces
 * @property {Array<String>} paths
 */

export {}