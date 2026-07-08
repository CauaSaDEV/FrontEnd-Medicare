import { createStore } from 'vuex'
import pacientes from './modules/pacientes'
import auth from './modules/auth'
import medicos from './modules/medicos'
import profissionais from './modules/profissionais'
import consultas from './modules/consultas'
import atendimentos from './modules/atendimentos'
import relatorios from './modules/relatorios'

export default createStore({
  modules: {
    pacientes,
    auth,
    medicos,
    profissionais,
    consultas,
    atendimentos,
    relatorios,
  },
})
