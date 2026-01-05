<template>
    <Layout>
        <wd-navbar fixed placeholder :bordered left-text="返回" custom-style="--wot-navbar-height:50px" safeAreaInsetTop>
            <template #left>
                <wd-icon name="setting1" @click="toSetting" />
            </template>
            <template #title>
                <wd-tabbar :custom-style="tabbarStyle" v-model="category" custom-class="indexTab" :bordered="bordered" @change="onChange">
                    <wd-tabbar-item title="经典" name="classic"></wd-tabbar-item>
                    <wd-tabbar-item title="我的" name="mine"></wd-tabbar-item>
                    <!-- <wd-tabbar-item title="现代" name="modern"></wd-tabbar-item> -->
                </wd-tabbar>
            </template>
        </wd-navbar>

        <template v-if="category=='mine'">
            <view class="card">
                <view class="pt-1">七巧板是全家都能玩的益智游戏，别拘束，大胆发挥想象力，拼出无限精彩🎉</view>
                <view class="text-right mt-2">
                    <wd-button size="small" type="primary" @click="toEditor">开始我的创作</wd-button>
                </view>
            </view>
            <view class="text-center">
                <wd-text :text="`当前共有`+graphs.length+`个创作`"  :size="fontSize"/>
            </view>
        </template>
        <template v-else>
            <wd-card custom-style="margin-bottom:0px;padding-top:10px">
                <view class="flex between mini switch">
                    <wd-text :text="`共 `+graphs.length+` 个图形（已解锁 ` + wonCount + ` 个）`"  :size="fontSize" custom-style="line-height:34px;"/>
                    <wd-cell custom-style="width: 120px;" title-width="64px" center title="分组显示" >
                        <template #title> <wd-text text="分组显示" :size="fontSize"/> </template>
                        <view class="text-right">
                            <wd-switch v-model="dataStore.groupView" size="18px" />
                        </view>
                    </wd-cell>
                </view>
                <wd-progress :percentage="wonPercent" />
            </wd-card>
        </template>

        <template v-if="category!='mine' && dataStore.groupView==true">
            <wd-card v-for="group in groups" :title="group||'默认分组'" custom-class="grid-card" custom-style="margin-top:12px">
                <wd-grid :gutter="4" :column="column" custom-style="--wot-grid-item-padding:2px 0;">
                    <wd-grid-item v-for="item in graphs.filter(g=>g.category==group)" :text="item.name" @tap="jump(item)" @longtap="toDel(item)" @longpress="toDel(item)" :key="item.id">
                        <Graph :paths="item.paths" :viewBox="item.box" :mask="!item.won"/>
                        <wd-text :text="item.name"/>
                    </wd-grid-item>
                </wd-grid>
            </wd-card>
        </template>
        <wd-grid v-else :gutter="16" :column="column" custom-style="--wot-grid-item-padding:8px 0;">
            <wd-grid-item v-for="item in graphs" :text="item.name" @tap="jump(item)" @longtap="toDel(item)" @longpress="toDel(item)" :key="item.id">
                <Graph :paths="item.paths" :viewBox="item.box" :mask="!item.won"/>
                <wd-text :text="item.name"/>
            </wd-grid-item>
        </wd-grid>

        <wd-action-sheet v-model="menu.show" :actions="actions" @select="onMenu" cancel-text="取消"/>
    </Layout>
</template>

<script setup>
    import { loadGraphs, loadMine, removeGraph, on, off } from '@U'
    import { useDataStore } from '@/store'

    import Graph from '@C/graph.vue'

    let { windowWidth } = uni.getSystemInfoSync()

    const toast = useToast()
    const message = useMessage()
    const router = useRouter()
    const dataStore = useDataStore()

    const MINE = 'mine'
    const width = 300
    const height = 300
    const column = ref(Math.ceil(windowWidth / 100))
    const fontSize = '14px'
    const tabbarStyle = `padding-right:20px;`

    const bordered = false
    let category = ref('classic')

    const groups = ref([])
    const graphs = ref([])
    const menu = reactive({ id:"", show:false, title:"" })
    const actions = [{name:"编辑"}, {name:"删除", color:"red"}]

    const withGroup = ref(false)

    const wonCount = ref(0)
    const wonPercent = computed(()=> graphs.value.length<=0?0: Math.floor((100 * wonCount.value / graphs.value.length)))

    const toSetting = ()=> router.push("/pages/setting")
    const toEditor = ()=> router.push("/pages-sub/editor")
    const jump = item=> {
        router.push(`/pages/play?id=${item.id}&mine=${category.value == MINE}`)
    }
    const toDel = item=>{
        if(category.value != MINE)
            return

        menu.title = item.name
        menu.id = item.id

        menu.show = true
    }

    const onMenu = ({ item, index })=>{
        if(index == 0){
            router.push(`/pages-sub/editor?id=${menu.id}`)
        }
        else if(index == 1){
            message
                .confirm({msg:`你正在删除图形 ⌈${menu.title}⌋ ，确定吗？`})
                .then(()=> removeGraph(menu.id).then(()=>{
                    let i = graphs.value.findIndex(g=>g.id==menu.id)
                    i >= 0 && graphs.value.splice(i, 1)

                    toast.success(`图形已删除`)
                }))
                .catch(()=>{})
        }
    }

    uni.onWindowResize(({ size:{ windowWidth}})=>{
        column.value = Math.ceil(windowWidth / 100)
    })

    const updateWonCount = ()=> wonCount.value = graphs.value.filter(g=>g.won===true).length
    const onDataList = list=>{
        graphs.value = list || []
        groups.value = new Set(graphs.value.map(g=>g.category))

        updateWonCount()
    }

    const refresh = (v='classic')=>{
        if(v==MINE)
            loadMine().then(onDataList)
        else
            loadGraphs(v=='classic'?0:1).then(onDataList)
    }

    const unlockNewId = id=>{
        let row = graphs.value.find(g=>g.id==id)
        if(row && row.won != true){
            row.won = true

            updateWonCount()
        }
    }

    watch(category, refresh)

    const buildShare = ()=>({ title:__APP_NAME__, content: `` })
    onShareAppMessage(res=>buildShare())
    // #ifdef MP-WEIXIN
    onShareTimeline(res=>buildShare())
    // #endif

    onMounted(()=>{
        refresh()

        on('win', unlockNewId)
    })

    onUnmounted(() => {
        off('win', unlockNewId)
    })
</script>
