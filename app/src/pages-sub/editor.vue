<template>
    <Layout :top="0" allHeight :title="title">
        <view v-if="!inited" class="text-center pt-2">
            <wd-loading />
        </view>
        <template v-else>
            <Canvas style="width: 100%;" ref="game" :graph="bean" :top="44" editor />
        </template>
    </Layout>
</template>

<script setup>
    import { Modes } from "@tangram/shared"
    import { getGraph } from '@U'
    import Canvas from '@C/canvas/index.vue'

    const message = useMessage()
    const toast = useToast()
    const route = useRoute()

    const inited = ref(false)
    const game = ref()
    const bean = ref({ mode: Modes.CLASSIC })
    const title = ref("编辑器")

    let id = null

    onMounted(() => {
        id = route.query.id

        if(!!id){
            getGraph(id, true).then(row=>{
                if(!row || !row.id){
                    toast.error(`图形不存在`)
                }
                else {
                    console.debug(`编辑`, row)
                    title.value = `编辑：${row.name}`
                    bean.value = row
                    inited.value = true
                }
            })
        }
        else {
            inited.value = true
        }
    })
</script>