<template>
    <aside class="bg-dark text-white p-3 vh-100" style="width: 250px;">
        <h4 class="mb-4">Menu</h4>
        <ul class="nav flex-column">
            <li class="nav-item">
                <router-link to="/dashboard" class="nav-link text-white">
                    <i class="bi bi-house-door me-2">Dashboard</i>
                </router-link>
            </li>
            <li class="nav-item">
                <router-link to="/pacientes" class="nav-link text-white">
                Pacientes
                </router-link>
            </li>

            <li class="nav-item">
                <router-link to="/medicos" class="nav-link text-white">
                Médicos
                </router-link>
            </li>

            <li class="nav-item">
                <router-link to="/agenda" class="nav-link text-white">
                Agenda
                </router-link>
            </li>

            <li class="nav-item">
                <router-link to="/consultas" class="nav-link text-white">
                    Consultas
                </router-link>
            </li>
         
                

        </ul>
    </aside>

</template>

<script>
export default{
    name: "Sidebar"
}
</script>

<style scoped>
</style>