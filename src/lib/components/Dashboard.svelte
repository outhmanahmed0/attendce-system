<script>
    import {
        attendance,
        WORK_START_TIME,
        LATE_THRESHOLD,
    } from "../stores/attendance";
    import { createEventDispatcher } from "svelte";

    // Dispatcher for navigation
    const dispatch = createEventDispatcher();

    // Check Status Helper
    $: statusColor = {
        NOT_CHECKED_IN: "bg-gray-100 text-gray-600",
        ON_TIME: "bg-green-100 text-green-600",
        LATE: "bg-red-100 text-red-600",
        CHECKED_OUT: "bg-blue-100 text-blue-600",
    }[$attendance.status];

    $: statusLabel = {
        NOT_CHECKED_IN: "Not Checked In",
        ON_TIME: "On Time",
        LATE: "Late",
        CHECKED_OUT: "Checked Out",
    }[$attendance.status];
</script>

<div class="min-h-screen bg-slate-50 relative pb-24">
    <!-- Header Decor -->
    <div
        class="absolute top-0 w-full h-64 bg-gradient-to-br from-indigo-600 to-purple-700 rounded-b-[2.5rem] shadow-lg"
    ></div>

    <!-- Content -->
    <div class="p-6 relative z-10">
        <!-- Header -->
        <div class="flex justify-between items-center mb-8 pt-4">
            <div>
                <h1 class="text-3xl font-bold text-white tracking-tight">
                    Dashboard
                </h1>
                <p class="text-indigo-100 text-sm font-medium opacity-90">
                    Welcome to your workspace
                </p>
            </div>
            <div
                class="h-12 w-12 rounded-2xl bg-white/20 backdrop-blur-md border border-white/30 flex items-center justify-center p-1 shadow-lg"
            >
                <div
                    class="h-full w-full bg-gradient-to-tr from-indigo-100 to-white rounded-xl flex items-center justify-center text-indigo-700 font-bold shadow-inner"
                >
                    U
                </div>
            </div>
        </div>

        <!-- Status Card -->
        <div
            class="bg-white rounded-3xl shadow-xl shadow-slate-200 p-6 mb-8 border border-slate-100 relative overflow-hidden group"
        >
            <div
                class="absolute top-0 right-0 w-32 h-32 bg-indigo-50 rounded-bl-full -mr-8 -mt-8 opacity-50 ease-in-out duration-500 group-hover:scale-110"
            ></div>

            <h2
                class="text-lg font-bold text-slate-800 mb-6 relative z-10 flex items-center gap-2"
            >
                Today's Status
                {#if $attendance.status === "ON_TIME"}
                    <span class="flex h-2 w-2 relative">
                        <span
                            class="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"
                        ></span>
                        <span
                            class="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"
                        ></span>
                    </span>
                {/if}
            </h2>

            <div class="flex items-center justify-between relative z-10">
                <div>
                    <p
                        class="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1"
                    >
                        Current State
                    </p>
                    <span
                        class={`px-4 py-2 rounded-xl text-sm font-bold inline-block shadow-sm ${
                            $attendance.status === "NOT_CHECKED_IN"
                                ? "bg-slate-100 text-slate-600"
                                : $attendance.status === "ON_TIME"
                                  ? "bg-emerald-100 text-emerald-700"
                                  : $attendance.status === "LATE"
                                    ? "bg-rose-100 text-rose-700"
                                    : "bg-blue-100 text-blue-700"
                        }`}
                    >
                        {statusLabel}
                    </span>
                </div>
                <div class="text-right">
                    <p
                        class="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1"
                    >
                        Check-in
                    </p>
                    <p
                        class="text-3xl font-bold text-slate-800 tracking-tight font-mono"
                    >
                        {$attendance.checkInTime
                            ? new Date(
                                  $attendance.checkInTime,
                              ).toLocaleTimeString([], {
                                  hour: "2-digit",
                                  minute: "2-digit",
                                  hour12: false,
                              })
                            : "--:--"}
                    </p>
                </div>
            </div>

            <!-- Alert for Late -->
            {#if $attendance.status === "LATE" && !$attendance.latePenaltyPaid}
                <div
                    class="mt-6 p-4 bg-rose-50 border border-rose-100 rounded-2xl flex items-center justify-between shadow-sm relative overflow-hidden"
                >
                    <div
                        class="absolute left-0 top-0 w-1 h-full bg-rose-500"
                    ></div>
                    <div class="flex items-center">
                        <div
                            class="bg-rose-100 p-2 rounded-full mr-3 text-rose-600"
                        >
                            <svg
                                xmlns="http://www.w3.org/2000/svg"
                                class="h-5 w-5"
                                viewBox="0 0 20 20"
                                fill="currentColor"
                            >
                                <path
                                    fill-rule="evenodd"
                                    d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z"
                                    clip-rule="evenodd"
                                />
                            </svg>
                        </div>
                        <div>
                            <span class="block text-sm text-rose-900 font-bold"
                                >Late Penalty</span
                            >
                            <span class="text-xs text-rose-600 font-medium"
                                >Action Required</span
                            >
                        </div>
                    </div>
                    <button
                        on:click={() => dispatch("navigate", "payment")}
                        class="text-xs bg-rose-600 hover:bg-rose-700 text-white px-4 py-2 rounded-lg font-bold shadow-md shadow-rose-200 active:scale-95 transition-all"
                    >
                        Pay
                    </button>
                </div>
            {/if}
        </div>

        <!-- Quick Actions -->
        <h3 class="text-lg font-bold text-slate-800 mb-4 px-1">
            Quick Actions
        </h3>
        <div class="grid grid-cols-2 gap-5 mb-8">
            <!-- Check In Button -->
            <button
                on:click={() => dispatch("navigate", "checkin")}
                class="relative overflow-hidden bg-white group hover:bg-blue-50/50 rounded-3xl p-6 shadow-lg shadow-slate-100 border border-slate-100 active:scale-[0.98] transition-all flex flex-col items-center justify-center text-center h-44 disabled:opacity-60 disabled:cursor-not-allowed"
                disabled={$attendance.status !== "NOT_CHECKED_IN"}
            >
                <div
                    class="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-blue-400 to-indigo-500"
                ></div>
                <div
                    class="bg-indigo-50 p-4 rounded-2xl mb-4 group-hover:bg-indigo-100 transition-colors"
                >
                    <svg
                        xmlns="http://www.w3.org/2000/svg"
                        class="h-8 w-8 text-indigo-600"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                        stroke-width="2"
                    >
                        <path
                            stroke-linecap="round"
                            stroke-linejoin="round"
                            d="M12 4v16m8-8H4"
                        />
                    </svg>
                </div>
                <span
                    class="font-bold text-lg text-slate-800 group-hover:text-indigo-700 transition-colors"
                    >Check In</span
                >
                <span class="text-xs text-slate-400 mt-1 font-medium"
                    >Start your day</span
                >
            </button>

            <!-- History Button -->
            <button
                on:click={() => dispatch("navigate", "history")}
                class="relative overflow-hidden bg-white group hover:bg-slate-50 rounded-3xl p-6 shadow-lg shadow-slate-100 border border-slate-100 active:scale-[0.98] transition-all flex flex-col items-center justify-center text-center h-44"
            >
                <div
                    class="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-slate-300 to-slate-400"
                ></div>
                <div
                    class="bg-slate-50 p-4 rounded-2xl mb-4 group-hover:bg-slate-100 transition-colors"
                >
                    <svg
                        xmlns="http://www.w3.org/2000/svg"
                        class="h-8 w-8 text-slate-600"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                        stroke-width="2"
                    >
                        <path
                            stroke-linecap="round"
                            stroke-linejoin="round"
                            d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
                        />
                    </svg>
                </div>
                <span class="font-bold text-lg text-slate-800">History</span>
                <span class="text-xs text-slate-400 mt-1 font-medium"
                    >View logs</span
                >
            </button>
        </div>

        <!-- Info -->
        <div
            class="bg-gradient-to-r from-indigo-50 to-blue-50 rounded-2xl p-5 border border-indigo-100/50"
        >
            <h4
                class="font-bold text-indigo-900 mb-3 flex items-center text-sm uppercase tracking-wide opacity-80"
            >
                <svg
                    xmlns="http://www.w3.org/2000/svg"
                    class="h-5 w-5 mr-2 text-indigo-500"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                >
                    <path
                        stroke-linecap="round"
                        stroke-linejoin="round"
                        stroke-width="2"
                        d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                    />
                </svg>
                Company Policy
            </h4>
            <div class="flex flex-col gap-2">
                <div
                    class="flex justify-between items-center text-sm bg-white/60 p-3 rounded-lg"
                >
                    <span class="text-indigo-700">Work Starts</span>
                    <span
                        class="font-mono font-bold text-indigo-900 bg-indigo-100 px-2 py-0.5 rounded"
                        >{WORK_START_TIME}</span
                    >
                </div>
                <div
                    class="flex justify-between items-center text-sm bg-white/60 p-3 rounded-lg"
                >
                    <span class="text-indigo-700">Late Threshold</span>
                    <span
                        class="font-mono font-bold text-rose-700 bg-rose-100 px-2 py-0.5 rounded"
                        >{LATE_THRESHOLD}</span
                    >
                </div>
            </div>
        </div>
    </div>
</div>
