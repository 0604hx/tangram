import mitt from 'mitt'

const emitter = mitt()

export const on = (name, handler)   => emitter.on(name, handler)
export const emit = (name, ps)      => emitter.emit(name, ps)
export const off = (name, handler)  => emitter.off(name, handler)