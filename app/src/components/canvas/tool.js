/**
 * 坐标点
 */
export class Point {
    constructor(x = 0, y = 0){
        this.x = x
        this.y = y
    }
}

/**
 * 边（两个点组成）
 */
export class Edge {
    /**
     *
     * @param {Point} p1
     * @param {Point} p2
     */
    constructor(p1, p2) {
        this.p1 = p1
        this.p2 = p2
    }
}

/**
 * 通过射线法判断坐标点是否在多边形内（凸边形）
 * @param {Number} x
 * @param {Number} y
 * @param {Array<Point>} points
 */
export const isPointInPolygon = (x,y, points)=>{
    // chatGPT 给出的代码
    let inside = false;

    for (let i = 0, j = points.length - 1; i < points.length; j = i++) {
        const xi = points[i].x, yi = points[i].y
        const xj = points[j].x, yj = points[j].y

        // 判断射线是否跨过边
        const intersect = ((yi > y) !== (yj > y)) && (x < (xj - xi) * (y - yi) / (yj - yi) + xi)
        if (intersect)
            inside = !inside
    }

    return inside

    // 千问3 给出的代码
    // let inside = false
    // let p1 = points[0]
    // for (let i = 1; i <= points.length; i++) {
    //     const p2 = points[i % points.length]
    //     if (y > Math.min(p1.y, p2.y)) {
    //         if (y <= Math.max(p1.y, p2.y)) {
    //             if (x <= Math.max(p1.x, p2.x)) {
    //                 if (p1.y !== p2.y) {
    //                     const xinters = ((y - p1.y) * (p2.x - p1.x)) / (p2.y - p1.y) + p1.x
    //                     if (p1.x === p2.x || x <= xinters)
    //                         inside = !inside
    //                 }
    //             }
    //         }
    //     }
    //     p1 = p2
    // }
    // return inside
}

/**
 * 计算多边形质心
 * @param {Array<Point>} points
 * @returns
 */
export const getCentroid = points=>{
    let area = 0, cx = 0, cy = 0
    const n = points.length
    for (let i = 0; i < n; i++) {
        const [x1, y1] = [points[i].x, points[i].y]
        const [x2, y2] = [points[(i + 1) % n].x, points[(i + 1) % n].y]
        const cross = x1 * y2 - x2 * y1
        area += cross
        cx += (x1 + x2) * cross
        cy += (y1 + y2) * cross
    }
    area *= 0.5
    if (Math.abs(area) < 1e-6) {
        // 退化情况：取平均值
        cx = points.reduce((s, p) => s + p.x, 0) / n
        cy = points.reduce((s, p) => s + p.y, 0) / n
    } else {
        cx /= (6 * area)
        cy /= (6 * area)
    }
    return { x: cx, y: cy }
}

/**
 * 绕中心顺时针旋转（angle 单位：度）
 *
 * @param {Array<Point>} points
 * @param {Number} angleDeg
 */
export const rotateSprite = (points, angleDeg)=>{
    const center = getCentroid(points)
    const rad = (angleDeg * Math.PI) / 180

    points.forEach(p => {
        // 平移到原点
        const dx = p.x - center.x
        const dy = p.y - center.y

        // 顺时针旋转（注意：顺时针 = -rad 在标准数学坐标系，但 Canvas y 向下，
        // 所以直接用 +rad 实现视觉顺时针）
        const cos = Math.cos(rad)
        const sin = Math.sin(rad)

        const rx = dx * cos + dy * sin
        const ry = -dx * sin + dy * cos

        // 平移回原位置
        p.x = rx + center.x
        p.y = ry + center.y
    })
}

/**
 * 将 #RRGGBBAA 转换为 rgba(R, G, B, A)
 * @param {string} hex 8位十六进制颜色（如 #ff000099）
 * @returns {string} rgba格式（如 rgba(255, 0, 0, 0.6)）
 */
export const hex8ToRgba = hex => {
    // 非8位格式直接返回
    if (!/^#[\da-fA-F]{8}$/.test(hex))
        return hex

    const r = parseInt(hex.slice(1, 3), 16)
    const g = parseInt(hex.slice(3, 5), 16)
    const b = parseInt(hex.slice(5, 7), 16)
    const a = parseInt(hex.slice(7, 9), 16) / 255
    return `rgba(${r}, ${g}, ${b}, ${a.toFixed(2)})`
}

/**
 * 判断两个板块是否重合（按坐标点的顺序判断）
 * @param {*} maskPiece
 * @param {*} userPiece
 * @param {*} eps
 * @returns
 */
export const isPieceMatch = (maskPiece, userPiece, eps = 8, fromStep=0)=>{
    let n = userPiece.points.length
    for (let i = 0; i < n; i++) {
        let p = maskPiece.points[i]
        let q = userPiece.points[(i+fromStep)%n]

        if (Math.abs(p.x - q.x) > eps || Math.abs(p.y - q.y) > eps) {
            return false
        }
    }

    return true
}

/**
 * 对于可翻转的板块，变换角度后顶点顺序错乱😔（目前不好解决）
 * 于是采用以下方式
 * @param {*} maskPiece
 * @param {*} userPiece
 * @param {*} eps
 * @returns
 */
export const isFlipablePieceMatch = (maskPiece, userPiece, eps = 8)=>{
    for(let i=0;i<userPiece.points.length;i++){
        if(isPieceMatch(maskPiece, userPiece, eps, i) === true){
            return true
        }
    }

    return false
}

/**
 * 保留一位小数点
 * @param {Number} num
 * @returns {Number}
 */
const fixNum = num => Math.round(num * 10) / 10

/**
 *
 * @param {Point} p
 * @param {Edge} edge
 * @returns {Number}
 */
export const pointToEdgeDistance = (p, { p1, p2 })=>{
    const A = p2.y - p1.y
    const B = p1.x - p2.x
    const C = p2.x*p1.y - p1.x*p2.y
    return Math.abs(A*p.x + B*p.y + C)/Math.hypot(A, B)
}

/**
 * 计算点到线段（Edge）的最短距离
 * @param {Point} p
 * @param {Edge} edge
 * @returns {Number}
 */
export const pointToEdgeDistance2 = (p, { p1, p2 }) => {
    // 向量 p1->p2
    const dx = p2.x - p1.x
    const dy = p2.y - p1.y

    // 线段长度的平方（避免开方）
    const lenSq = dx * dx + dy * dy

    // 如果线段退化为点（p1 === p2）
    if (lenSq === 0)
        return Math.hypot(p.x - p1.x, p.y - p1.y);

    // 计算投影参数 t（0 <= t <= 1 表示垂足在线段上）
    const t = Math.max(0, Math.min(1,
        ((p.x - p1.x) * dx + (p.y - p1.y) * dy) / lenSq
    ))

    // 垂足坐标
    const projX = p1.x + t * dx
    const projY = p1.y + t * dy

    // 返回点到垂足的距离
    return Math.hypot(p.x - projX, p.y - projY)
}