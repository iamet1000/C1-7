<template>
  <div style="max-width: 800px; margin: auto; font-family: sans-serif;">
    <h1>FHIR 資源交換測試系統</h1>

    <section class="card">
      <h2>1. 依序建立資源</h2>
      
      <div class="step">
        <h3>步驟 A: 建立 Organization</h3>
        <input v-model="orgName" placeholder="輸入機構名稱" />
        <button @click="createOrganization">建立</button>
        <p v-if="orgResult.id" class="success">
          ✅ 成功! ID: {{ orgResult.id }} | HTTP 狀態碼: {{ orgResult.status }}
        </p>
      </div>

      <div class="step" v-if="orgResult.id">
        <h3>步驟 B: 建立 Location (綁定至機構 {{ orgResult.id }})</h3>
        <input v-model="locName" placeholder="輸入地點名稱" />
        <button @click="createLocation">建立</button>
        <p v-if="locResult.id" class="success">
          ✅ 成功! ID: {{ locResult.id }} | HTTP 狀態碼: {{ locResult.status }}
        </p>
      </div>

      <div class="step" v-if="orgResult.id">
        <h3>步驟 C: 建立 Patient (綁定至機構 {{ orgResult.id }})</h3>
        <input v-model="patientFamily" placeholder="姓氏 (Family)" />
        <input v-model="patientGiven" placeholder="名字 (Given)" />
        <button @click="createPatient">建立</button>
        <p v-if="patientResult.id" class="success">
          ✅ 成功! ID: {{ patientResult.id }} | HTTP 狀態碼: {{ patientResult.status }}
        </p>
      </div>
    </section>

    <section class="card">
      <h2>2. 查詢資源</h2>
      
      <div class="step">
        <h3>查詢某 Organization 的所有病人</h3>
        <input v-model="queryOrgId" placeholder="輸入 Organization ID" />
        <button @click="queryPatientsByOrg">查詢</button>
        <div v-if="orgPatientsResult">
          <p>共找到 {{ orgPatientsResult.total }} 位病人</p>
          <ul>
            <li v-for="entry in orgPatientsResult.entry" :key="entry.resource.id">
              ID: {{ entry.resource.id }} - 
              姓名: {{ entry.resource.name?.[0]?.family }} {{ entry.resource.name?.[0]?.given?.join(' ') }}
            </li>
          </ul>
        </div>
      </div>

      <div class="step">
        <h3>查詢指定 ID 病人</h3>
        <input v-model="queryPatientId" placeholder="輸入 Patient ID" />
        <button @click="queryPatientById">查詢</button>
        <pre v-if="singlePatientResult" class="json-box">{{ singlePatientResult }}</pre>
      </div>
    </section>
  </div>
</template>

<script setup>
import { ref } from 'vue';
import axios from 'axios';

const API_BASE = 'http://localhost:3000/api';

// --- 建立資源狀態 ---
const orgName = ref('Test Hospital');
const orgResult = ref({ id: null, status: null });

const locName = ref('Main Building');
const locResult = ref({ id: null, status: null });

const patientFamily = ref('Wang');
const patientGiven = ref('Xiao Ming');
const patientResult = ref({ id: null, status: null });

// --- 查詢資源狀態 ---
const queryOrgId = ref('');
const orgPatientsResult = ref(null);

const queryPatientId = ref('');
const singlePatientResult = ref(null);

// --- 執行方法 ---
const createOrganization = async () => {
  try {
    const res = await axios.post(`${API_BASE}/organization`, { name: orgName.value });
    orgResult.value = res.data;
    queryOrgId.value = res.data.id; // 自動填入下方查詢框方便測試
  } catch (error) {
    alert('建立失敗');
  }
};

const createLocation = async () => {
  try {
    const res = await axios.post(`${API_BASE}/location`, { 
      name: locName.value, 
      orgId: orgResult.value.id 
    });
    locResult.value = res.data;
  } catch (error) {
    alert('建立失敗');
  }
};

const createPatient = async () => {
  try {
    const res = await axios.post(`${API_BASE}/patient`, { 
      familyName: patientFamily.value,
      givenName: patientGiven.value,
      orgId: orgResult.value.id 
    });
    patientResult.value = res.data;
    queryPatientId.value = res.data.id; // 自動填入下方查詢框方便測試
  } catch (error) {
    alert('建立失敗');
  }
};

const queryPatientsByOrg = async () => {
  if (!queryOrgId.value) return;
  try {
    const res = await axios.get(`${API_BASE}/organization/${queryOrgId.value}/patients`);
    orgPatientsResult.value = res.data;
  } catch (error) {
    alert('查詢失敗');
  }
};

const queryPatientById = async () => {
  if (!queryPatientId.value) return;
  try {
    const res = await axios.get(`${API_BASE}/patient/${queryPatientId.value}`);
    singlePatientResult.value = res.data;
  } catch (error) {
    alert('查詢失敗');
  }
};
</script>

<style scoped>
.card {
  border: 1px solid #ccc;
  padding: 20px;
  margin-bottom: 20px;
  border-radius: 8px;
  background-color: #f9f9f9;
}
.step {
  margin-bottom: 20px;
  padding: 15px;
  background-color: white;
  border-left: 4px solid #4CAF50;
  box-shadow: 0 2px 4px rgba(0,0,0,0.1);
}
input {
  padding: 8px;
  margin-right: 10px;
}
button {
  padding: 8px 16px;
  cursor: pointer;
}
.success {
  color: green;
  font-weight: bold;
  margin-top: 10px;
}
.json-box {
  background-color: #282c34;
  color: #abb2bf;
  padding: 15px;
  border-radius: 5px;
  overflow-x: auto;
}
</style>