<template>
    <Layout :top="0" allHeight :title>
        <!-- <wd-navbar fixed placeholder :bordered="false" :title="bean.name||''" safeAreaInsetTop>
            <template #left>
                <view class="flex">
                    <wd-icon @click="goBack" name="chevron-left" size="28px" />
                    <wd-popover custom-class="ml-2" mode="menu" :content="menu" @menuclick="onMenuClick" >
                        <wd-icon @click="handleBackHome" name="setting1" size="24px"/>
                    </wd-popover>
                </view>
            </template>
        </wd-navbar> -->

        <view v-if="!bean.id" class="text-center pt-2">
            <wd-loading />
            <view class="mt-1">
                <wd-text text="数据加载中..." />
            </view>
        </view>
        <template v-else>
            <Canvas style="width: 100%;" ref="game" :top="44" :onWin="onWin" :graph="bean" />
        </template>

        <Confetti ref="confetti" />
    </Layout>
</template>

<script setup>
    import { winGraph, getGraph, emit, toast } from '@U'
    import Canvas from '@C/canvas/index.vue'
    import Confetti from '@C/confetti.vue'

    const message = useMessage()

    const route = useRoute()
    const router = useRouter()

    const game = ref()
    // const menu = [ { iconClass:'refresh1', content:'重置拼图', id:'reset' }, { id:'answer', iconClass:'help-circle', content:'查看答案' }]

    let id = null
    let isMine = false
    let title = ref(__APP_NAME__)
    let bean = ref({})
    let confetti = ref()

    const onWin = ({ paths, pieces, size })=> {
        confetti.value.start()

        winGraph(id).then(()=>{
            toast(`成功解锁${title.value}`)
            emit('win', id)
        })
    }

    const goBack = ()=> router.back()

    onMounted(() => {
        id = route.query.id
        isMine = route.query.mine == 'true'

        getGraph(id, isMine).then(row=>{
            if(!row || !row.id){
                toast(`找不到指定图形`, 'warning')
                return
            }

            bean.value = row
            title.value = bean.value.name

            // setTimeout(()=>onWin({}), 2000)
        })
    })
</script>