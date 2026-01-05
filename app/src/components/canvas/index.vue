<template>
    <!-- 目前不支持纯 WEB 环境，如需支持，请兼容 @mousemove="touchmove" -->
    <canvas canvas-id="canvas" id="canvas"
        @touchmove.native.stop="touchmove"
        @touchend="touchend"
        @touchstart="touchstart"
        :style="`width: 100%;height: calc(100vh - ${top}px - ${bottom}px);`"></canvas>

    <ControlPane v-if="inited"
        :graphId="graph.id" :graphName="graph.name" :editor :game="canvas"
        :mode="graph.mode" :minHeight="30+(safeAreaInsets.bottom||0)"
        :getAnswer />
</template>

<script setup>
    import { initCanvas } from '.'
    import ControlPane from './control-pane.vue'
    import { useDataStore } from '@/store'

    const props = defineProps({
        config: {type:Object, default:{}},          //配置信息
        graph: {type:Object},
        editor:{type:Boolean, default: false},      //是否为编辑模式
        onWin: {type:Function},
        top:{type:Number, default:0},               //顶部预留空间
        bottom:{type:Number, default:0},            //底部预留空间
        withPane: {type:Boolean, default: true},    //是否启用底部控制面板
    })

    const dataStore = useDataStore()
    const { statusBarHeight=0, safeAreaInsets } = uni.getSystemInfoSync()

    const instance = getCurrentInstance()
    let inited = ref(false)
    let canvas

    const touchstart = e=>{
        if(e && e.touches?.length){
            let { clientX, clientY } = e.touches[0]
            canvas.onClick(clientX, clientY-props.top-statusBarHeight)
        }
    }
    const touchmove = e=>{
        if(e && e.touches?.length){
            let { clientX, clientY } = e.touches[0]

            canvas.onMove(clientX, clientY-props.top-statusBarHeight)
        }
    }
    const touchend = e=> canvas.endTouch()

    /**
     * 获取答案
     */
    const getAnswer = ()=> {
        let { paths, box } = props.graph
        return { paths, box }
    }

    const onWin = ()=> props.onWin && props.onWin(canvas.getPaths())
    const createCanvas = ()=> {
        canvas = initCanvas(
            instance,
            Object.assign({}, { ...dataStore.config }, props.config),
            { graph: props.graph, editMode: props.editor === true, onWin }
        )
    }

    watch(props.graph, ()=>{
        console.debug(`图形对象变更`, props.graph, instance)
        createCanvas()
    })

    onMounted(() => {
        createCanvas()

        if(props.withPane === true)
            nextTick(()=> inited.value=true)
    })

    // const checkBoard = ()=> canvas.checkAllInBoard()
    // const reset = ()=> canvas.reset()
    // const getPaths = ()=> canvas.getPaths()
    // const moveToCenter = ()=> canvas.moveToCenter()
    // const changeEnv = (...ps)=> canvas.changeEnv(...ps)
    // const control = (...ps)=> canvas.control(...ps)
    // const checkWhole = ()=> canvas.checkWhole()

    // defineExpose( { checkBoard, reset, getPaths, moveToCenter, changeEnv, control, checkWhole })
</script>