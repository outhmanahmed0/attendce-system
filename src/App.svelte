<script>
  import { onMount } from "svelte";
  import { auth } from "./lib/stores/auth";
  import Login from "./lib/components/Login.svelte";
  import Dashboard from "./lib/components/Dashboard.svelte";
  import CheckIn from "./lib/components/CheckIn.svelte";
  import History from "./lib/components/History.svelte";
  import Payment from "./lib/components/Payment.svelte";

  let currentPage = "home"; // home, checkin, history, payment

  function handleNavigate(event) {
    currentPage = event.detail;
  }
</script>

<main
  class="min-h-screen bg-slate-50 text-slate-900 font-sans antialiased selection:bg-primary-100 selection:text-primary-700"
>
  {#if !$auth.isAuthenticated}
    <Login />
  {:else if currentPage === "home"}
    <Dashboard on:navigate={handleNavigate} />
  {:else if currentPage === "checkin"}
    <CheckIn on:navigate={handleNavigate} />
  {:else if currentPage === "history"}
    <History on:navigate={handleNavigate} />
  {:else if currentPage === "payment"}
    <Payment on:navigate={handleNavigate} />
  {/if}
</main>
