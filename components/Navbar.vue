<template>
    <nav class="navbar navbar-dark bg-primary">
        <div class="container-fluid">
            <button class="btn btn-primary" @click="abrirMenu">
                ☰
            </button>
            <span class="navbar-brand mb-0 h1">
                MediCare
            </span>
        </div>
    </nav> 
</template>


<script setup>

const emit = defineEmits(['toggle-menu'])

function abrirMenu(){
    emit('toggle-menu')
}

</script>

<style scoped>

nav{
    height: 70px;
}

</style>
