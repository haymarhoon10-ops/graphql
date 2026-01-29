import { formatKB } from "./utils.js";
import {
  drawAuditChart,
  drawPassFailChart,
  drawXPPerProject
} from "./svg.js";


const LOGIN_URL = "https://learn.reboot01.com/api/auth/signin";
const GRAPHQL_URL = "https://learn.reboot01.com/api/graphql-engine/v1/graphql";

let token = "";

const savedToken = localStorage.getItem("session_token");

if (savedToken) {
  token = savedToken;
  document.addEventListener("DOMContentLoaded", () => {
    document.getElementById("dashboard").hidden = false;
    document.getElementById("loginBox").hidden = true;
    loadProfile();
  });
}



async function login() {
  const user = document.getElementById("usernameInput").value
  const password = document.getElementById("passwordInput").value


  let combined = user + ":" + password
  let basic = btoa(combined)
  const res = await fetch(LOGIN_URL, {
    method: "POST",
    headers: {
      Authorization: `Basic ${basic}`
    }
  }

  )

  const data = await res.json()

  if (data.error) {
    document.getElementById("errorMsg").innerHTML = "Invalid Credentials"
    return
  }

  token = data

  localStorage.setItem("session_token", data)

  document.getElementById("dashboard").hidden = false
  document.getElementById("loginBox").hidden = true
  loadProfile();
}


function logout() {
    localStorage.removeItem("session_token");
  token = "";
  document.getElementById("dashboard").hidden = true;
  document.getElementById("loginBox").hidden = false;
}


async function gql(query, variables = {}) {
  const res = await fetch(GRAPHQL_URL, {
    method: "POST",
    headers: {
      "Authorization": `Bearer ${token}`,
      "Content-Type": "application/json"
    },
    body: JSON.stringify({ query, variables })
  });

   if (res.status === 401 || res.status === 403) {
    alert("Session expired. Please login again.");
    logout();
    return;
  }

  const data = await res.json();
  return data.data;
}

//asd
async function loadProfile() {
  console.log("LOADED")

  const userData = await gql(`
   query {
   user {
   id
   login
   }
   }
  `)

  const user = userData.user[0]

  document.getElementById("uid").innerHTML = user.id
  document.getElementById("username").innerHTML = user.login


  const levelData = await gql(`
    {
      transaction(
        where: {
          _and: [
            { userId: { _eq: ${user.id} } },
            { type: { _ilike: "%level%" } }
          ]
        },
        order_by: { createdAt: desc },
        limit: 1
      ) {
        amount
        createdAt
      }
    }
  `);

  if (levelData.transaction.length > 0) {
    const level = levelData.transaction[0].amount;
    document.getElementById("userLevel").innerText = level;
  } else {
    document.getElementById("userLevel").innerText = "0";
  }


  const transData = await gql(`
    query {
    transaction(where: { userId: { _eq: ${user.id} }}) {
    type
    amount
    path
  }
    }
    `)

  let totalXP = 0
  let auditUp = 0
  let auditDown = 0

  transData.transaction.forEach(t => {
    if (t.type == "xp") {
      totalXP += t.amount
    }

    if (t.type === "up") auditUp += t.amount;
    if (t.type === "down") auditDown += t.amount;

  });

  document.getElementById("totalXP").innerText = formatKB(totalXP);
  document.getElementById("auditUp").innerText = formatKB(auditUp);
  document.getElementById("auditDown").innerText = formatKB(auditDown);

  const ratio = auditUp / auditDown;
const rounded = Number(ratio.toFixed(1));

  document.getElementById("auditRatio").innerHTML = rounded


  drawAuditChart(auditUp, auditDown)


  const resultData = await gql(`
  query {
    result {
      grade
      object {
        name
        type
      }
    }
  }
`);




console.log("RAW RESULT DATA:", resultData.result.slice(0, 10));

let pass = 0;
let fail = 0;

resultData.result.forEach(r => {
  if (!r.object) return;

  if (r.object.type !== "project") return;

  if ((r.object.name || "").toLowerCase().includes("piscine")) return;

  if (Number(r.grade) >= 1) pass++;
  else fail++;
});

document.getElementById("passCount").innerText = pass;
document.getElementById("failCount").innerText = fail;

drawPassFailChart(pass, fail)


const xpProjectData = await gql(`
  query {
    transaction(
      where: {
        _and: [
          { userId: { _eq: ${user.id} } },
          { type: { _eq: "xp" } }
        ]
      }
    ) {
      amount
      object {
        name
        type
      }
    }
  }
`);

const projectXP = xpProjectData.transaction.filter(t =>
  t.object && t.object.type === "project"
);

console.log("PROJECT XP SAMPLE:", projectXP.slice(0, 5)); // DEBUG

drawXPPerProject(projectXP);


}

window.login = login;
window.logout = logout;
