<script>
  import { onMount } from "svelte";
  import { auth } from "./lib/stores/auth";
  import { Router, Link, Route } from "svelte-routing"; // Import svelte-routing
  import Login from "./lib/components/Login.svelte";
  import Dashboard from "./lib/components/Dashboard.svelte";
  import CheckIn from "./lib/components/CheckIn.svelte";
  import History from "./lib/components/History.svelte";
  import Payment from "./lib/components/Payment.svelte";

  export let url = ""; // For SSR or testing, though likely client-side only here
</script>

<main
  class="min-h-screen bg-slate-50 text-slate-900 font-sans antialiased selection:bg-primary-100 selection:text-primary-700"
>
  {#if !$auth.isAuthenticated}
    <Login />
  {:else}
    <Router {url}>
      <!-- Dashboard is likely the default home route -->
      <Route path="/" component={Dashboard} />
      <Route path="/checkin" component={CheckIn} />
      <Route path="/history" component={History} />
      <Route path="/payment" component={Payment} />
    </Router>
  {/if}
</main>
