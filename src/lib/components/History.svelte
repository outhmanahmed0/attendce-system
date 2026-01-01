<script>
    import { attendance } from "../stores/attendance";
    import { createEventDispatcher } from "svelte";

    const dispatch = createEventDispatcher();

    // Reverse logs to show newest first
    $: sortedLogs = [...$attendance.logs].reverse();

    function getStatusBadge(status) {
        switch (status) {
            case "ON_TIME":
                return "bg-green-100 text-green-700";
            case "LATE":
                return "bg-red-100 text-red-700";
            case "CHECKED_OUT":
                return "bg-blue-100 text-blue-700";
            default:
                return "bg-gray-100 text-gray-700";
        }
    }
</script>

<div class="min-h-screen bg-slate-50 flex flex-col relative">
    <!-- Header -->
    <div
        class="bg-white sticky top-0 z-20 shadow-sm border-b border-slate-100 px-6 py-5 flex items-center justify-between"
    >
        <div class="flex items-center">
            <button
                on:click={() => dispatch("navigate", "home")}
                aria-label="Back"
                class="mr-4 p-2 rounded-xl text-slate-500 hover:bg-slate-50 hover:text-primary-600 transition-colors"
            >
                <svg
                    xmlns="http://www.w3.org/2000/svg"
                    class="h-6 w-6"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    stroke-width="2"
                >
                    <path
                        stroke-linecap="round"
                        stroke-linejoin="round"
                        d="M15 19l-7-7 7-7"
                    />
                </svg>
            </button>
            <h1 class="text-xl font-bold text-slate-800 tracking-tight">
                History
            </h1>
        </div>
        <!-- Optional Filter/Action Button could go here -->
    </div>

    <!-- Content -->
    <div class="p-6 pb-24 space-y-4">
        {#if sortedLogs.length === 0}
            <div
                class="flex flex-col items-center justify-center pt-32 text-slate-400"
            >
                <div
                    class="w-24 h-24 bg-slate-100 rounded-full flex items-center justify-center mb-6"
                >
                    <svg
                        xmlns="http://www.w3.org/2000/svg"
                        class="h-10 w-10 opacity-40"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                    >
                        <path
                            stroke-linecap="round"
                            stroke-linejoin="round"
                            stroke-width="1.5"
                            d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                        />
                    </svg>
                </div>
                <p class="font-medium text-slate-500">No records found yet.</p>
                <p class="text-xs mt-1">Check in to see your history here.</p>
            </div>
        {:else}
            {#each sortedLogs as log}
                <div
                    class="bg-white p-5 rounded-2xl shadow-sm border border-slate-100 flex justify-between items-center transform transition-all hover:scale-[1.01] active:scale-[0.99]"
                >
                    <div class="flex items-center gap-4">
                        <div
                            class={`w-12 h-12 rounded-xl flex items-center justify-center ${log.type === "CHECK_IN" ? "bg-indigo-50 text-indigo-600" : "bg-orange-50 text-orange-600"}`}
                        >
                            {#if log.type === "CHECK_IN"}
                                <svg
                                    xmlns="http://www.w3.org/2000/svg"
                                    class="h-6 w-6"
                                    fill="none"
                                    viewBox="0 0 24 24"
                                    stroke="currentColor"
                                    stroke-width="2"
                                >
                                    <path
                                        stroke-linecap="round"
                                        stroke-linejoin="round"
                                        d="M11 16l-4-4m0 0l4-4m-4 4h14m-5 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h7a3 3 0 013 3v1"
                                    />
                                </svg>
                            {:else}
                                <svg
                                    xmlns="http://www.w3.org/2000/svg"
                                    class="h-6 w-6"
                                    fill="none"
                                    viewBox="0 0 24 24"
                                    stroke="currentColor"
                                    stroke-width="2"
                                >
                                    <path
                                        stroke-linecap="round"
                                        stroke-linejoin="round"
                                        d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h7a3 3 0 013 3v1"
                                    />
                                </svg>
                            {/if}
                        </div>
                        <div>
                            <p class="font-bold text-slate-800 text-base">
                                {log.type === "CHECK_IN"
                                    ? "Check In"
                                    : "Check Out"}
                            </p>
                            <p
                                class="text-xs text-slate-500 font-medium mt-1 flex items-center gap-1"
                            >
                                <svg
                                    xmlns="http://www.w3.org/2000/svg"
                                    class="h-3 w-3"
                                    fill="none"
                                    viewBox="0 0 24 24"
                                    stroke="currentColor"
                                >
                                    <path
                                        stroke-linecap="round"
                                        stroke-linejoin="round"
                                        stroke-width="2"
                                        d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
                                    />
                                </svg>
                                {new Date(log.time).toLocaleDateString(
                                    undefined,
                                    {
                                        weekday: "short",
                                        month: "short",
                                        day: "numeric",
                                    },
                                )}
                                <span class="mx-1">•</span>
                                {new Date(log.time).toLocaleTimeString(
                                    undefined,
                                    { hour: "2-digit", minute: "2-digit" },
                                )}
                            </p>
                        </div>
                    </div>
                    <span
                        class={`px-3 py-1.5 text-xs font-bold rounded-full border ${
                            log.status === "ON_TIME"
                                ? "bg-emerald-50 text-emerald-600 border-emerald-100"
                                : log.status === "LATE"
                                  ? "bg-rose-50 text-rose-600 border-rose-100"
                                  : "bg-blue-50 text-blue-600 border-blue-100"
                        }`}
                    >
                        {log.status.replace("_", " ")}
                    </span>
                </div>
            {/each}
        {/if}
    </div>
</div>
