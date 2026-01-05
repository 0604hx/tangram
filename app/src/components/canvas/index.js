import polygon from "polygon-clipping"

import { Edge, isFlipablePieceMatch, isPieceMatch, isPointInPolygon, Point, pointToEdgeDistance, rotateSprite } from "./tool"
import { BOX_SIZE, COLORS, Modes, BLACK, TEXTURE, BORDER } from "@tangram/shared"

const { windowWidth, windowHeight, safeAreaInsets } = uni.getSystemInfoSync()


const FIXED_KEY = ["sprites"]
const X = "x"
const Y = "y"

let texture = null

const requestAnimation = func=>{
    if(typeof requestAnimationFrame != 'undefined')
        return requestAnimationFrame(func)
    if(typeof wx != 'undefined' && wx.requestAnimationFrame)
        return wx.requestAnimationFrame(func)

    return setTimeout(func, 30)
}

const L_100     = 100.0
const L_70_7    = 70.7
const L_50      = 50
const L_35_35   = 35.35
const L_25      = 25

/**
 * 均以左下角为初始点（0, 0)
 */
const PIECE_SHAPES = [
    //经典七巧板
    [
        { id:"大三角A", points: [[0, 0], [L_70_7, 0], [0, -L_70_7]] },
        { id:"大三角B", points: [[0, 0], [L_70_7, 0], [0, -L_70_7]] },
        { id:"正方形", points:  [[0, 0], [L_35_35, 0], [L_35_35, -L_35_35], [0, -L_35_35]] },
        { id:"中三角", points:  [[0, 0], [L_70_7, 0], [L_35_35, -L_35_35]]},
        { id:"平行四边形", points: [[0, 0], [L_35_35, 0], [L_35_35+L_35_35, -L_35_35], [L_35_35, -L_35_35]], flip: true},
        { id:"小三角A", points: [[0, 0], [L_35_35, 0], [0, -L_35_35]]},
        { id:"小三角B", points: [[0, 0], [L_35_35, 0], [0, -L_35_35]]},
    ],
    //现代七巧板（未定义）
    [
        { id:"圆形" },
        { id:"凹弧长条", flip:true },
        { id:"斜四边形", flip:true },
        { id:"三角形" },
        { id:"复杂多边形", flip:true },
        { id:"半圆", flip:true },
        { id:"扇形", flip:true }
    ]
]

const config = {
    canvasId: "canvas",         //canvas 元素ID
    size: BOX_SIZE,             //七巧板棋盘尺寸（标准正方形为 100）
    maxWidth: 450,              //棋盘最大尺寸（单位px）,请设置为 150 的倍数
    maxTop: 15,                 //棋盘离顶部最大距离（单位px）
    grid: true,                 //是否显示网格
    gridNum: 25,                //网格数（行与列）
    gridColor: "#CCCCCC",     //网格颜色
    border: false,              //是否显示实线边框
    borderColor: "#999999",   //实线边框颜色
    gridToPiece: 80,            //棋盘到板块区域的单位距离
    selectedMode: TEXTURE,      //选中元素的高亮模式
    pieceStrokeWidth: 2,        //板块边框大小
    pieceStrokeSelected: 2,     //板块选中后边框大小
    pieceRadius: 4,             //板块圆角（暂未实现）
    pieceStrokeColor: "#787878",
    pieceStrokeColorSelected: "#000000",
    pieceColors: COLORS,
    pieceRotate: -45,            //每次旋转的角度（默认45度）
    // pieceMask: 'rgba(51, 51, 51, 0.8)',      //板块底色
    pieceMask: "#333333",
    autoSnap: true,             //编辑模式下自动吸附
}

class Sprite{
    constructor(id, movable=false){
        this.id = id
        this.x = 0
        this.y = 0
        this.width = 0
        this.height = 0
        this.movable = movable
        this.angle = 0

        /**
         * @type {Array<Point>}
         */
        this.points = []
    }

    /**
     *
     * @param {Number} x
     * @param {Number} y
     */
    setXY (x,y){
        this.x = x
        this.y = y
    }

    /**
     * 旋转指定的角度
     * @param {Number} step
     */
    rotate (step){
        this.angle = (this.angle + step) % 360

        rotateSprite(this.points, step)
    }

    /**
     * 平移
     * @param {String} direction
     * @param {Number} step
     */
    move (direction=X, step=1){
        for(let p of this.points){
            p[direction] += step
        }
    }


    /**
     * 绘制元素，子元素需要重写该方法
     * @param {UniApp.CanvasContext} ctx
     */
    draw (ctx){
        console.debug(`${this.id} 绘制...`)
    }
}

class ChessBoard extends Sprite {
    constructor(id){
        super(id)
        /**@type {Array<Piece>} */
        this.pieces = null
    }

    /**
     * 绘制棋盘
     * @param {UniApp.CanvasContext} ctx
     * @param {import("@tangram/shared").Env} env
     */
    draw (ctx, env){
        env.debug && console.debug(`绘制棋盘，width=${this.width}`)

        ctx.strokeStyle = config.gridColor
        ctx.lineWidth = 1
        ctx.setLineDash([6, 6])

        const cell = this.width / config.gridNum

        try{
            let offset = config.border ? 1:0

            if(config.grid){
                // 横线
                for (let i = offset; i <= config.gridNum - offset; i++) {
                    const y = i * cell
                    ctx.beginPath()
                    ctx.moveTo(this.x, y + this.y)
                    ctx.lineTo(this.width + this.x, y + this.y)
                    ctx.stroke()
                }
                //竖线
                for (let i = offset; i <= config.gridNum - offset; i++) {
                    const x = i * cell
                    ctx.beginPath()
                    ctx.moveTo(this.x + x, this.y)
                    ctx.lineTo(this.x + x, this.y + this.height)
                    ctx.stroke()
                }
            }

            if(offset > 0){
                //绘制边框
                ctx.strokeStyle = config.borderColor
                ctx.lineWidth = 0.5
                ctx.setLineDash([])
                ctx.beginPath()
                ctx.moveTo(this.x, this.y)
                ctx.lineTo(this.x + this.width, this.y)
                ctx.lineTo(this.x + this.width, this.y + this.width)
                ctx.lineTo(this.x, this.y + this.width)
                ctx.lineTo(this.x, this.y)
                ctx.stroke()
            }

            this.pieces && this.pieces.forEach(p=>p.draw(ctx, env))
        }catch(e){
            console.error(`[ERROR]`, e)
        }
    }
}

class Piece extends Sprite {
    constructor(id, color){
        super(id, true)
        this.color = color
        this.flipable = false
        this.flip = false       //是否旋转
    }

    /**
     *
     * @param {Point} p
     */
    addPoint (p){
        this.points.push(p)
    }

    /**
     * 设置背景颜色
     * @param {String} color
     */
    setColor (color){
        if(!!color)
            this.color = color
    }

    /**
     * 翻转操作
     * @param {Boolean} 是否变换角度
     * @param {Boolean} 是否以原点（起始点的 X）作为镜像轴
     */
    doFlip (changeAngle=true, useCenter=true){
        if(!this.flipable)
            return

        const pivotX = !useCenter? this.points[0].x : this.points.map(p=>p.x).reduce((sum, v)=>sum+v) / this.points.length
        for(let p of this.points){
            p.x = 2 * pivotX - p.x
        }
        if(changeAngle)
            this.angle = - this.angle
        this.flip = !this.flip
    }

    /**
     * 七巧板绘制
     * @param {UniApp.CanvasContext} ctx
     * @param {import("@tangram/shared").Env} env
     */
    draw (ctx, env){
        env.debug && console.debug(`绘制${this.id}`, this.points)
        if(!this.points.length) {
            env.debug && console.debug(`PIECE [${this.id}] 未设置坐标点...`)
            return
        }

        ctx.beginPath()

        for(let i=0;i<this.points.length;i++){
            let p = this.points[i]
            if(i == 0)
                ctx.moveTo(p.x, p.y)
            else
                ctx.lineTo(p.x, p.y)
        }

        ctx.closePath()

        ctx.fillStyle = env.editMode && env.dark ? BLACK : this.color
        ctx.fill()

        if(config.selectedMode == TEXTURE){
            if(this.movable && env.selected == this.id){
                ctx.fillStyle = texture
                ctx.fill()
            }
        }
        else if(config.selectedMode == BORDER){
            ctx.lineWidth = env.selected == this.id ? config.pieceStrokeSelected : config.pieceStrokeWidth
            ctx.strokeStyle = !this.movable? this.color: (env.selected == this.id ? config.pieceStrokeColorSelected : config.pieceStrokeColor)
            ctx.setLineDash(0)
            ctx.stroke()
        }
    }

    /**
     * 构建对应的 SVG 路径
        { data:'M0 0 L100 0 L50 50 Z' },
        { data:'M0 100 L0 0 L50 50 Z'},
        { data:'M0 100 L50 100 L25 75 Z'},
        { data:'M75 25 L50 50 L75 75 Z' },
        { data:'M50 100 L100 100 L100 50 Z'},
        { data:'M50 50 L25 75 L50 100 L75 75 Z'},
        { data:'M100 0 L75 25 L75 75 L100 50 Z'}

     * @param {import("@tangram/shared").Env} env
     * @returns {String}
     */
    toSVGPath (env){
        //暂不处理特殊的圆弧
        let paths = []
        for(let i=0;i<this.points.length;i++){
            let p = this.points[i]

            paths.push(`${i==0?"M":"L"}${p.x/env.pxr} ${p.y/env.pxr}`)
        }
        paths.push("Z")
        return paths.join(" ")
    }
}

/**
 * 添加棋盘元素
 * @param {import("@tangram/shared").Env} env
 * @param {Array<Marker>} maskPiece
 */
const createBoard = (env, maskPiece)=>{
    let board = new ChessBoard(`棋盘`)
    board.width = env.width
    board.height = env.width
    board.setXY(env.topX, env.topY)

    if(maskPiece && Array.isArray(maskPiece)){
        let pieces = buildPieces(env, maskPiece)
        pieces.forEach(p=> {
            p.color = config.pieceMask
            p.movable = false
        })

        board.pieces = pieces
    }

    env.sprites.push(board)
}


/**
 * 构建七巧板
 * @param {import("@tangram/shared").Env} env
 * @param {Array<import("@tangram/shared").Marker>} initData
 * @returns {Array<Piece>}
 */
const buildPieces = (env, initData=[])=>{
    let { topX, topY, colors, pxr, width, mode } = env

    /**@type {Array<import("@tangram/shared").Marker>} */
    let masks = []

    //有初始值的情况下
    if(Array.isArray(initData) && initData.length){
        masks = JSON.parse(JSON.stringify(initData))
        //修复初始值（相对值）到真实的像素坐标
        for(let d of masks){
            d.x = topX + d.x * pxr
            d.y = topY + d.y * pxr
        }
    }
    else{
        //构建初始坐标
        let piecePadding = Math.floor(width / 7) - 5
        let y = topY + width + config.gridToPiece * pxr

        for(let i =0;i < PIECE_SHAPES[mode].length;i++){
            let piece = PIECE_SHAPES[mode][i]
            masks.push({ index: i, x: topX+i*piecePadding, y, rotate:0 })
        }
    }

    /**@type {Array<Piece>} */
    let pieces = []
    for(let i=0;i<masks.length;i++){
        let marker = masks[i]
        let base = PIECE_SHAPES[mode][marker.index||i]
        if(!base) continue

        let piece = new Piece(base.id)
        piece.angle = marker.rotate || 0

        const rad = marker.rotate? ((marker.flip?1:-1) * marker.rotate * Math.PI / 180) : 0
        for(let p of base.points){
            let x = pxr * p[0]
            let y = pxr * p[1]
            //处理旋转
            if(rad != 0){
                let rx = x * Math.cos(rad) - y * Math.sin(rad)
                let ry = x * Math.sin(rad) + y * Math.cos(rad)
                x = rx
                y = ry
            }
            piece.addPoint(new Point(x + marker.x, y + marker.y))
        }

        piece.flipable  = base.flip === true
        marker.flip === true && piece.doFlip(false, false)

        pieces.push(piece)
    }
    return pieces
}

/**
 * 添加7个可移动的板块
 * @param {import("@tangram/shared").Env} env
 * @param {Array<Marker>} pieces
 */
const createPieces = (env, initPieces) =>{
    let pieces = buildPieces(env, initPieces)
    pieces.forEach((piece, index)=>{
        piece.setColor(env.colors[index])
        env.sprites.push(piece)
    })
}

/**
 * 拼好的图形不在棋盘中心 → 自动整体移动到中心
 * 七巧板最终形成一个封闭图形，所以只要找到所有用户板块的最小外接矩形，再把它的中心点移动到棋盘中心即可
 * @param {import("@tangram/shared").Env} env
 */
const pieceToCenter = env=>{
    let pieces = env.getPieces()
    //找到所有 userPieces 的最小包围盒
    let xs = [], ys = []
    for (let p of pieces){
        for(let pt of p.points){
            xs.push(pt.x)
            ys.push(pt.y)
        }
    }
    const minX = Math.min(...xs)
    const maxX = Math.max(...xs)
    const minY = Math.min(...ys)
    const maxY = Math.max(...ys)
    const width = maxX - minX
    const height = maxY - minY

    //计算棋盘中心点
    const center = { x: env.topX + env.width/2, y: env.topY + env.width/2 }

    //求平移量 Δx / Δy，将整个图形移动到棋盘中心
    const dx = center.x - (minX + width/2)
    const dy = center.y - (minY + height/2)

    //对拼好的七块进行整体平移
    for(let p of pieces){
        for(let pt of p.points){
            pt.x += dx
            pt.y += dy
        }
    }
}

/**
 * 获取全部边
 * @param {Array<Point>} points
 */
const getEdges = points=>{
    const edges = []
    for(let i=0;i<points.length;i++){
        edges.push(new Edge(points[i], points[(i+1)%points.length]))
    }
    return edges
}

/**
 * 判断两条边是否平行
 * @param {Edge} edgeA
 * @param {Edge} edgeB
 * @param {Number} tolerance
 * @returns {Boolean}
 */
const isEdgeParallel = (edgeA, edgeB, tolerance = 1e-10)=>{
    const dx1 = edgeA.p2.x - edgeA.p1.x
    const dy1 = edgeA.p2.y - edgeA.p1.y

    const dx2 = edgeB.p2.x - edgeB.p1.x
    const dy2 = edgeB.p2.y - edgeB.p1.y

    // 计算叉积：v1 × v2 = dx1*dy2 - dy1*dx2
    const cj = dx1*dy2 - dy1*dx2
    // 考虑浮点误差，判断叉积是否接近0
    return Math.abs(cj) < tolerance
}

/**
 * 自动吸附，目前只实现水平/垂直方向的吸附
 * @param {import("@tangram/shared").Env} env
 * @param {Number} eps 距离误差
 */
const autoSnap = (env, eps=5, tolerance = 1e-10)=>{
    let pieces = env.getPieces()

    /**@type {Piece} */
    let curPiece = pieces.find(s=>s.id == env.selected)
    const edges = getEdges(curPiece.points)

    for(let p of pieces){
        if(p.id == curPiece.id) continue

        const tmpEdges = getEdges(p.points)
        for(let edgeA of edges){
            const dx1 = edgeA.p2.x - edgeA.p1.x
            const dy1 = edgeA.p2.y - edgeA.p1.y

            for(let edgeB of tmpEdges){
                const dx2 = edgeB.p2.x - edgeB.p1.x
                const dy2 = edgeB.p2.y - edgeB.p1.y

                //①判断是否平行
                // 计算叉积：v1 × v2 = dx1*dy2 - dy1*dx2
                const cj = dx1*dy2 - dy1*dx2
                // 考虑浮点误差，判断叉积是否接近0
                if(!(Math.abs(cj) < tolerance)) continue

                //②判断方向是否相反（防止贴错方向）
                const isOpposite = (dx1*dx2 + dy1*dy2)<0
                if(!isOpposite) continue

                //③距离足够近
                let d = pointToEdgeDistance(edgeA.p1, edgeB)

                if(d > eps) continue

                // ✅ 吸附：平移 piece
                const dx = edgeB.p1.x - edgeA.p2.x
                const dy = edgeB.p1.y - edgeA.p2.y

                // console.debug(`吸附`, dx, dy)
                for(let p of curPiece.points){
                    if(Math.abs(dx2)<0.1){
                        //垂直方向，只平移x轴
                        p.x += dx
                        if(Math.abs(dy)<eps)
                            p.y += dy
                    }
                    else if(Math.abs(dy2)<0.1){
                        //水平方向，只平移y轴
                        p.y += dy
                        if(Math.abs(dx)<eps)
                            p.x += dx
                    }
                    else {
                        //暂不做斜移（算法有误😂）
                    }
                }

                return true
            }
        }
    }
    return false
}

/**
 * 判断游戏是否胜利
 * @param {Array<Piece>} maskPieces 底框
 * @param {Array<Piece>} userPieces 用户七巧板
 * @param {Number} eps 允许的误差（px）
 * @returns {Boolean}
 */
const checkWin = (maskPieces, userPieces, eps = 6)=>{
    // 用户的板块是否已被匹配（避免重复使用）
    const used = new Set()

    for (let mask of maskPieces) {
        let matched = false

        for (let i = 0; i < userPieces.length; i++) {
            if (used.has(i)) continue // 已匹配的不再匹配

            let user = userPieces[i]

            // 点数量必须一致（避免把三角形和正方形匹到一起）
            if (user.points.length !== mask.points.length)
                continue

            if (mask.flipable ? isFlipablePieceMatch(mask, user, eps) : isPieceMatch(mask, user, eps)) {
                used.add(i)   // 标记匹配成功
                matched = true
                break
            }
        }

        // 有一个底框图形找不到对应的用户板块
        if (!matched){
            console.debug(`板块`, mask, `没有匹配的用户板块...`, userPieces.find(p=>p.id==mask.id))
            return false
        }
    }

    // 七块全部匹配成功
    return true
}

/**
 *
 * @param {*} instance
 * @param {Boolean} editMode 是否为编辑模式
 * @param {config} ps
 * @param {Graph} graph
 * @param {Function} onWin
 */
export const initCanvas = (instance, ps={}, { graph, debug=false, editMode=false, onWin }) => {
    Object.assign(config, ps)
    console.debug(config)

    //计算单元格与像素之间的比例
    const pxr = windowWidth>config.maxWidth ?
        config.maxWidth/config.size
        :
        Math.floor(windowWidth / config.size) + (windowWidth % config.size > config.size/2 ? 0.5:0)

    const width = Math.min(config.size * pxr, config.maxWidth)
    const topX = Math.floor((windowWidth - width)/2)
    const topY = Math.min(config.maxTop, topX)

    console.debug(`计算环境：像素比=${pxr} 棋盘宽度=${width} 顶点X=${topX} 顶点Y=${topY}`, `编辑模式=${editMode}`)

    /**@type {import("@tangram/shared").Env} */
    const env = {
        windowHeight, windowHeight,
        pxr,
        width,
        topX,
        topY,
        sprites: [],
        colors: config.pieceColors,
        dark: true,
        debug,
        mode: graph?.mode || Modes.CLASSIC,
        editMode,
        running: true,

        setUser (x, y){
            this.userX = x
            this.userY = y
        },
        /**
         * 获取当前可操作的板块列表
         * @returns {Array<Piece>}
         */
        getPieces (){
            return this.sprites.filter(p=>p instanceof Piece)
        }
    }

    const ctx = uni.createCanvasContext(config.canvasId, instance)

    if(config.selectedMode == TEXTURE){
        texture = ctx.createPattern("/static/bg_64.png", 'repeat')
    }

    if(editMode==true){
        createBoard(env)
        createPieces(env, graph?.pieces)
    }
    else{
        createBoard(env, graph.pieces)
        createPieces(env)
    }

    const redraw = ()=>{
        console.debug(`[REDRAW] 开始绘制 ${env.sprites.length} 个组件...`)
        ctx.clearRect(0,0, env.windowWidth, env.windowHeight)
        for(let sprite of env.sprites){
            sprite.draw(ctx, env)
        }
        ctx.draw()
    }
    const refresh = ()=> requestAnimation(redraw)

    const checkWinDo = ()=>{
        let userPieces = env.getPieces()
        let isWin = checkWin(env.sprites[0].pieces, userPieces)

        if(isWin === true){
            env.running = false
            env.selected = undefined

            refresh()

            onWin && onWin()
        }
    }

    refresh()

    let clickCount = 0
    let clickTimer = null

    return {
        /**
         * 更新环境变量
         * @param {String} key
         * @param {*} value
         * @param {Boolean} redraw
         */
        changeEnv (key, value, redraw=false){
            if(!key in env) return
            if(key in FIXED_KEY)    return

            env[key] = value
            redraw === true && refresh()
        },
        /**
         * 重置可移动板块
         */
        reset (){
            for(let i=env.sprites.length;i>=0;i--){
                if(env.sprites[i] instanceof Piece)
                    env.sprites.splice(i, 1)
            }

            env.selected = undefined
            createPieces(env)
            refresh()
        },
        /**
         * 操控当前板块
         * @param {String} action 可选值：X、Y、ROTATE、FLIP
         * @param {Number} step 默认值 0
         */
        control (action, step=0){
            if(step == 0)       return
            if(!env.selected)    return
            /**@type {Piece} */
            let piece = env.sprites.find(s=>s.id == env.selected)

            if(action == "ROTATE")      piece.rotate(step || config.pieceRotate)
            else if(action == "FLIP")   piece.doFlip()
            else if(action == X)        piece.move(X, step)
            else if(action == Y)        piece.move(Y, step)
            else {
                return
            }

            refresh()

            if(!env.editMode && (action == X || action == Y))
                checkWinDo()
        },
        onClick (x, y){
            if(!env.running)    return

            env.touching = true

            let { sprites } = env
            let hitIndex = -1
            let hasChange = false
            //判断图形点击
            for(let i = sprites.length-1;i >= 0; i--){
                if(sprites[i].movable){
                    let selected = isPointInPolygon(x, y, sprites[i].points)

                    if(selected){
                        hitIndex = i
                        env.setUser(x, y)

                        if(sprites[i].id != env.selected){
                            env.selected = sprites[i].id
                            //将选择的板块挪到最前面（数组最后）
                            const item = sprites.splice(i, 1)[0]
                            sprites.push(item)

                            hasChange = true
                        }
                        break
                    }
                }
            }

            //重复点击某个板块
            if(hitIndex>=0 && !hasChange){
                clickCount ++

                setTimeout(()=>{
                    if(env.moving){
                        // clickCount = 0
                        return
                    }
                    if(env.touching === true)   return

                    //第一次点击，需要等待第二次点击
                    if(clickCount === 1){
                        clickTimer = setTimeout(()=>{
                            clickTimer = null
                            clickCount = 0

                            sprites[hitIndex].rotate(config.pieceRotate)
                            refresh()
                        }, 200)
                    }
                    //第二次点击
                    else if(clickCount === 2){
                        clearTimeout(clickTimer)

                        clickTimer = null
                        clickCount = 0

                        /**
                         * @type {Piece}
                         */
                        let piece = sprites[hitIndex]
                        piece.doFlip()

                        refresh()
                    }
                }, 150)
            }

            if(hitIndex<0 && env.selected){
                env.selected = undefined
                hasChange = true
            }

            //仅当命中，或者不命中同时当前有选中才重绘
            hasChange && refresh()
        },

        onMove (x, y){
            let { selected } = env
            //如果没有选中的板块，忽略
            if(!selected)   return

            //寻找匹配的元素
            let sprite = env.sprites.find(s=>s.id == selected)
            if(!sprite)     return

            env.moving = true

            let mX = x - env.userX
            let mY = y - env.userY

            //更新图形的每一个顶点
            for(let point of sprite.points){
                point.x += mX
                point.y += mY
            }

            env.setUser(x, y)
            //重绘界面
            refresh()
        },

        endTouch (){
            env.touching = false
            let { moving } = env

            if(moving === true){
                clickCount = 0
                env.moving = false

                //停止移动时，计算是否符合获胜条件
                if(!env.editMode){
                    checkWinDo()
                }
                else {
                    //自动吸附
                    config.autoSnap && autoSnap(env) && refresh()
                }
            }
        },

        moveToCenter (){
            pieceToCenter(env)
            refresh()
        },

        /**
         * 是否全部板块都在棋盘内
         */
        checkAllInBoard (){
            let { topX, topY, width } = env
            for(let sp of env.getPieces()){
                for(let p of sp.points){
                    if(p.x < topX || p.y < topY || p.x> topX + width || p.y> topY + width)
                        return false
                }
            }

            return true
        },

        /**
         * 返回板块信息
         */
        getPaths (){
            let { mode, pxr, topX, topY } = env
            /**@type {Array<Piece>} */
            let userPieces = env.getPieces()

            let paths = []
            /**@type {Array<Marker>} */
            let pieces = []
            userPieces.forEach(piece=>{
                let index = PIECE_SHAPES[mode].findIndex(p=>p.id == piece.id)

                let pt = piece.points[0]

                pieces[index] = {
                    x: (pt.x - topX)/pxr,
                    y: (pt.y - topY)/pxr,
                    rotate: piece.angle
                }
                if(piece.flip === true)
                    pieces[index].flip = true

                paths[index] = piece.toSVGPath(env)
            })

            return { pieces, paths, box: config.size }
        },

        /**
         * 判断当前七巧板能否形成一个连续的整体
         * 借助 polygon-clipping 库
         * @returns {Boolean}
         */
        checkWhole (){
            /**@type {Array<Piece>} */
            let pieces = env.getPieces()
            let polys = pieces.map(p=>[p.points.map(pt=>[pt.x, pt.y])])

            let outline = polygon.union(...polys)
            return Array.isArray(outline) && outline.length == 1 && outline[0].length == 1
        }
    }
}