<template>
    <wd-floating-panel v-model:height="panelHeight" :contentDraggable="true" :anchors>
        <view :style="controlStyle">
            <wd-row :gutter="10">
                <wd-col :span="8">
                    <wd-row>
                        <wd-col :span="8" :offset="8" custom-class="text-center">
                            <wd-button type="icon" icon="chevron-up-circle" @click="control('y', -1)"/>
                        </wd-col>
                    </wd-row>
                    <wd-row>
                        <wd-col :span="8" custom-class="text-right">
                            <wd-button size="large" type="icon" icon="chevron-left-circle" @click="control('x', -1)"/>
                        </wd-col>
                        <wd-col :span="8" custom-class="text-center">
                            <!-- <wd-text text="平移" /> -->
                            <!-- <wd-button custom-style="--wot-button-icon-fs: 28px" type="icon" icon="refresh1" @click="control('ROTATE')"></wd-button> -->
                            <wd-button type="icon" @click="control('ROTATE')">旋转</wd-button>
                        </wd-col>
                        <wd-col :span="8" custom-class="text-left">
                            <wd-button type="icon" icon="chevron-right-circle" @click="control('x', 1)"/>
                        </wd-col>
                    </wd-row>
                    <wd-row>
                        <wd-col :span="8" :offset="8" custom-class="text-center">
                            <wd-button type="icon" icon="chevron-down-circle" @click="control('y', 1)" />
                        </wd-col>
                    </wd-row>
                </wd-col>
                <template v-if="editor">
                    <wd-col :span="8" custom-class="flex vertical between" :custom-style="colStyle">
                        <wd-cell title="纯黑渲染" title-width="60px" center>
                            <view class="text-right">
                                <wd-switch v-model="useDark" size="24px" @change="({ value })=>env('dark', value)"/>
                            </view>
                        </wd-cell>

                        <view class="flex between">
                            <wd-button size="small" type="info" @click="control('FLIP')">翻转</wd-button>
                            <wd-button size="small" type="info" @click="moveToCenter">居中</wd-button>
                        </view>
                        <wd-button block size="small" type="info" @click="reset(true)">重置为默认位置</wd-button>
                    </wd-col>
                    <wd-col :span="8" custom-class="flex vertical between" :custom-style="colStyle">
                        <wd-button size="small" block type="info" @click="checkWhole">检测图形整体性</wd-button>
                        <wd-button size="small" block @click="toSave">保存</wd-button>
                    </wd-col>
                </template>
                <!-- 玩家模式 -->
                <template v-else>
                    <wd-col :span="8" custom-class="flex vertical between" :custom-style="colStyle">
                        <wd-button size="small" type="info" @click="control('FLIP')">翻转</wd-button>
                        <wd-button size="small" type="info" @click="reset(true)">重置为默认位置</wd-button>
                    </wd-col>
                    <wd-col :span="8">
                        <wd-popover v-model="answerPane" placement="left-start" :disabled="showAnswer" custom-style="--wot-popover-padding:3px;width:100%" :visible-arrow="false">
                            <template #content>
                                <view style="width:180px;padding: 6px 12px; text-align: left;" class="space vertical">
                                    <wd-text text="其实你离成功不远啦，确定要看正确拼法吗？" />
                                    <view class="text-right">
                                        <wd-button size="small" type="info" @click="answerPane=false">取消</wd-button>
                                        <wd-button size="small" custom-style="margin-left:8px" type="primary" @click="loadAnswer">确定</wd-button>
                                    </view>
                                </view>
                            </template>
                            <wd-button v-if="!showAnswer" :custom-style="{ width: '100%', height:(height-6)+'px'}" :round="false" size="large" type="info">答案</wd-button>
                            <wd-transition v-else show name="zoom-in" :duration="1200">
                                <view class="card" style="padding: 0px; margin: 0 5px;" @click.native.stop="closeAnswer">
                                    <Graph :paths="answer.paths" :viewBox="answer.box" :mask="false" />
                                </view>
                            </wd-transition>
                        </wd-popover>
                    </wd-col>
                </template>
            </wd-row>
        </view>
    </wd-floating-panel>
</template>

<script setup>
    import { saveGraph, showConfirm, toast, showInput } from '@U'
    import Graph from '@C/graph.vue'

    const props = defineProps({
        graphId:{type:String, default:null},
        graphName:{type:String, default:null},
        game: {type:Object, default:null},
        mode: {type:Number},
        iconSize: {type:Number, default:36},
        height: { type:Number, default: 120 },
        editor: {type:Boolean, default: false},
        minHeight: {type:Number, default: 30},
        getAnswer: {type:Function}
    })

    const message = useMessage()

    let anchors = [props.minHeight, props.height + props.minHeight, props.height * 3]
    let panelHeight = ref(props.minHeight)

    let answerPane = ref(false)
    let showAnswer = ref(false)
    let answer = null
    let useDark = ref(true)

    let curGraph = { id : props.graphId, name: props.graphName}

    const controlStyle = {
        padding: "1px",
        "--wot-button-icon-size": props.iconSize + "px",
        "--wot-button-icon-fs": props.iconSize + "px",
        "--wot-cell-padding": "4px",
        "--wot-cell-wrapper-padding": "0px"
    }
    const colStyle = `height:`+(props.height-6)+'px;'

    const moveToCenter = ()=>{
        props.game.moveToCenter()
        toast(`图形已居中`)
    }
    const resetDo = ()=>{
        props.game.reset()
        toast(`重置完成`)
    }
    const reset = (confirm=false)=>{
        if(confirm === false)   return resetDo()

        showConfirm("重置七巧板", `恢复板块到起始位置，确定吗？`, resetDo)
    }
    const toSave = ()=>{
        if(!props.game.checkAllInBoard()){
            return toast(`请将全部板块拖动到网格内`, 'error')
        }

        let { pieces, box, paths } = props.game.getPaths()
        console.debug([
            "[",
            pieces.map(item => `    ${JSON.stringify(item)},`).join('\n'),
            "]"
        ].join('\n'))
        console.debug(paths)
        showInput(
            `保存图形`,
            "",
            name =>{
                if(!name){
                    return toast(`请输入名称`, 'error')
                }

                saveGraph({ id: curGraph.id, name, mode: props.mode, pieces, paths, box }).then(id=>{
                    if(curGraph.name != name)
                        curGraph.name = name
                    if(!curGraph.id){
                        toast(`图形保存成功`)
                        curGraph.id = id
                    }
                    else{
                        toast(`${curGraph.name}更新成功`)
                    }
                })
            }
        )
        // message
        //     .prompt({
        //         title: `保存图形`,
        //         inputValue: curGraph.name,
        //         inputPlaceholder: `请输入图形名称`,
        //         msg: `图形仅自己看得到`,
        //         confirmButtonText: "提交"
        //     })
        //     .then(({ value })=>{
        //         saveGraph({ id: curGraph.id, name:value, mode: props.mode, pieces, paths, box }).then(id=>{
        //             if(curGraph.name != value)
        //                 curGraph.name = value
        //             if(!curGraph.id){
        //                 toast(`图形保存成功`)
        //                 curGraph.id = id
        //             }
        //             else{
        //                 toast(`⌈${curGraph.name}⌋更新成功`)
        //             }
        //         })
        //     })
        //     .catch(()=>{})
    }

    //控制当前元素
    const control = (action, step=null)=> props.game.control(action, step)
    const env = (key, value, redraw=true)=> props.game.changeEnv(key, value, redraw)
    const checkWhole = ()=> {
        let isWhole = props.game.checkWhole()
        if(isWhole)
            toast(`恭喜，图形是一个整体`)
        else
            toast(`板块未形成一个整体`, 'none')
    }
    const loadAnswer = ()=>{
        answerPane.value = false
        if(!answer){
            answer = props.getAnswer()
            if(answer == null || answer.paths==null){
                toast(`答案信息有误`, 'error')
            }
        }

        if(answer && answer.paths){
            showAnswer.value = true
        }
    }
    const closeAnswer = ()=>{
        showAnswer.value = false
        nextTick(()=> answerPane.value = false)
    }

    onMounted(() => {
        // anchors.value = [props.minHeight, props.height + props.minHeight, props.height * 3]
        // panelHeight.value = anchors.value[1]
        // console.debug(panelHeight.value, anchors.value)
        panelHeight.value = anchors[1]
    })
</script>