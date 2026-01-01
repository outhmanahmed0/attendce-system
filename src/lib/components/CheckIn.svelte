<script>
    import { attendance, LATE_THRESHOLD } from "../stores/attendance";
    import {
        alipay,
        getDistanceFromLatLonInKm,
        COMPANY_COORDS,
        ALLOWED_RADIUS_KM,
    } from "../utils/alipay";
    import { createEventDispatcher, onMount } from "svelte";

    const dispatch = createEventDispatcher();

    let step = "LOCATION"; // LOCATION, SCAN, SUCCESS, FAILURE
    let loading = false;
    let errorMessage = "";
    let currentLocation = null;
    let distance = 0;

    // 1. Verify Location on Mount (or on demand)
    async function verifyLocation() {
        step = "LOCATION";
        loading = true;
        errorMessage = "";
        try {
            const loc = await alipay.getLocation();
            currentLocation = loc;

            // Calculate Distance
            const dist = getDistanceFromLatLonInKm(
                loc.latitude,
                loc.longitude,
                COMPANY_COORDS.latitude,
                COMPANY_COORDS.longitude,
            );
            distance = dist;
            console.log(`Distance: ${dist}km, Allowed: ${ALLOWED_RADIUS_KM}km`);

            if (dist <= ALLOWED_RADIUS_KM) {
                step = "SCAN";
            } else {
                errorMessage = `You are too far from the office (${dist.toFixed(2)}km). Max allowed: ${ALLOWED_RADIUS_KM}km.`;
                step = "FAILURE";
            }
        } catch (error) {
            console.error(error);
            errorMessage = "Could not get location. Please enable permissions.";
            step = "FAILURE";
        } finally {
            loading = false;
        }
    }

    // 2. Scan QR Code
    async function scanQr() {
        loading = true;
        try {
            const result = await alipay.scan();
            console.log("Scan Result:", result);

            // Validation: Ensure scanned code is the company code
            if (result.code === "valid_company_qr_code") {
                performCheckIn();
            } else {
                throw new Error("Invalid QR Code");
            }
        } catch (error) {
            console.error(error);
            errorMessage = "QR Scan failed or Invalid Code.";
            step = "FAILURE";
            loading = false;
        }
    }

    // 3. Perform Check In Logic
    function performCheckIn() {
        const now = new Date();
        const currentTimeString = now.toTimeString().slice(0, 5); // HH:MM

        const isLate = currentTimeString > LATE_THRESHOLD;

        attendance.checkIn(now.toISOString(), isLate);
        step = "SUCCESS";
        loading = false;

        setTimeout(() => {
            dispatch("navigate", "home");
        }, 2000);
    }

    onMount(() => {
        verifyLocation();
    });
</script>

<div
    class="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 flex flex-col relative overflow-hidden"
>
    <!-- Background Decor (Blobs) -->
    <div
        class="absolute top-0 left-0 w-full h-96 bg-gradient-to-br from-primary-100/40 to-purple-100/40 rounded-b-[3rem] -z-0"
    ></div>
    <div
        class="absolute -top-24 -right-24 w-64 h-64 bg-primary-200/30 rounded-full blur-3xl"
    ></div>
    <div
        class="absolute top-48 -left-20 w-72 h-72 bg-indigo-200/20 rounded-full blur-3xl"
    ></div>

    <div class="relative z-10 flex flex-col h-full p-6">
        <!-- Header -->
        <div class="flex items-center mb-8">
            <button
                on:click={() => dispatch("navigate", "home")}
                aria-label="Back"
                class="mr-4 p-3 rounded-xl bg-white/60 backdrop-blur-md shadow-sm border border-white/50 text-slate-600 hover:bg-white hover:text-primary-600 transition-all active:scale-95"
            >
                <svg
                    xmlns="http://www.w3.org/2000/svg"
                    class="h-5 w-5"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    stroke-width="2.5"
                >
                    <path
                        stroke-linecap="round"
                        stroke-linejoin="round"
                        d="M15 19l-7-7 7-7"
                    />
                </svg>
            </button>
            <h1 class="text-2xl font-bold text-slate-800 tracking-tight">
                Check In
            </h1>
        </div>

        <div class="flex-1 flex flex-col items-center justify-center -mt-10">
            <!-- Loading State -->
            {#if loading}
                <div
                    class="bg-white/70 backdrop-blur-xl p-8 rounded-3xl shadow-xl shadow-slate-200/50 border border-white flex flex-col items-center w-full max-w-sm"
                >
                    <div class="relative mb-6">
                        <div
                            class="animate-spin rounded-full h-16 w-16 border-4 border-slate-100 border-t-primary-500"
                        ></div>
                        <div
                            class="absolute top-0 left-0 h-16 w-16 rounded-full border-4 border-transparent border-t-primary-500 opacity-20 animate-ping"
                        ></div>
                    </div>

                    <h3 class="text-lg font-semibold text-slate-800 mb-2">
                        {#if step === "LOCATION"}
                            Verifying Location...
                        {:else if step === "SCAN"}
                            Processing Scan...
                        {/if}
                    </h3>
                    <p class="text-slate-500 text-sm text-center">
                        Please wait a moment
                    </p>
                </div>

                <!-- Success State -->
            {:else if step === "SUCCESS"}
                <div
                    class="bg-white/80 backdrop-blur-xl p-10 rounded-3xl shadow-xl shadow-green-100 border border-white text-center w-full max-w-sm animate-bounce-in"
                >
                    <div
                        class="h-24 w-24 bg-gradient-to-tr from-green-100 to-emerald-50 rounded-full flex items-center justify-center mx-auto mb-6 shadow-sm ring-4 ring-white"
                    >
                        <svg
                            xmlns="http://www.w3.org/2000/svg"
                            class="h-12 w-12 text-emerald-500"
                            fill="none"
                            viewBox="0 0 24 24"
                            stroke="currentColor"
                            stroke-width="3"
                        >
                            <path
                                stroke-linecap="round"
                                stroke-linejoin="round"
                                d="M5 13l4 4L19 7"
                            />
                        </svg>
                    </div>
                    <h2 class="text-3xl font-bold text-slate-800 mb-2">
                        Checked In!
                    </h2>
                    <p class="text-slate-500 font-medium">
                        Have a great day at work.
                    </p>
                </div>

                <!-- Failure/Retry State -->
            {:else if step === "FAILURE"}
                <div
                    class="bg-white/80 backdrop-blur-xl p-8 rounded-3xl shadow-xl shadow-red-100 border border-white text-center w-full max-w-sm"
                >
                    <div
                        class="h-20 w-20 bg-red-50 rounded-full flex items-center justify-center mx-auto mb-6 shadow-sm ring-4 ring-white"
                    >
                        <svg
                            xmlns="http://www.w3.org/2000/svg"
                            class="h-10 w-10 text-red-500"
                            fill="none"
                            viewBox="0 0 24 24"
                            stroke="currentColor"
                            stroke-width="2.5"
                        >
                            <path
                                stroke-linecap="round"
                                stroke-linejoin="round"
                                d="M6 18L18 6M6 6l12 12"
                            />
                        </svg>
                    </div>
                    <h2 class="text-xl font-bold text-slate-800 mb-2">
                        Check-in Failed
                    </h2>
                    <p class="text-slate-500 mb-8 leading-relaxed text-sm">
                        {errorMessage}
                    </p>
                    <button
                        on:click={verifyLocation}
                        class="w-full bg-slate-900 text-white py-4 rounded-xl font-semibold shadow-lg shadow-slate-200 active:scale-[0.98] transition-all hover:bg-slate-800"
                    >
                        Try Again
                    </button>
                </div>

                <!-- Scan State -->
            {:else if step === "SCAN"}
                <div class="w-full max-w-sm">
                    <div
                        class="bg-white/70 backdrop-blur-xl p-8 rounded-3xl shadow-xl shadow-slate-200/60 border border-white mb-8 text-center relative overflow-hidden group"
                    >
                        <!-- Decorative gradient inside card -->
                        <div
                            class="absolute top-0 left-0 w-full h-2 bg-gradient-to-r from-blue-500 to-indigo-500"
                        ></div>

                        <div
                            class="mx-auto w-28 h-28 bg-indigo-50 rounded-full flex items-center justify-center mb-5 relative"
                        >
                            <span
                                class="absolute h-full w-full rounded-full border-2 border-indigo-100 animate-ping opacity-40 duration-3000"
                            ></span>
                            <span
                                class="absolute inline-flex h-3 w-3 rounded-full bg-green-500 border-2 border-white top-2 right-4 shadow-sm"
                            ></span>
                            <svg
                                xmlns="http://www.w3.org/2000/svg"
                                class="h-12 w-12 text-indigo-600"
                                fill="none"
                                viewBox="0 0 24 24"
                                stroke="currentColor"
                                stroke-width="2"
                            >
                                <path
                                    stroke-linecap="round"
                                    stroke-linejoin="round"
                                    d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"
                                />
                                <path
                                    stroke-linecap="round"
                                    stroke-linejoin="round"
                                    d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"
                                />
                            </svg>
                        </div>
                        <h3 class="text-xl font-bold text-slate-800 mb-1">
                            Location Verified
                        </h3>
                        <div
                            class="flex items-center justify-center gap-2 mb-2"
                        >
                            <span
                                class="px-3 py-1 bg-green-100 text-green-700 text-xs font-bold rounded-full"
                                >Passed</span
                            >
                            <span class="text-slate-400 text-xs font-mono"
                                >{distance.toFixed(3)}km</span
                            >
                        </div>

                        <p class="text-slate-500 text-sm">
                            You are within range. Ready to scan the office QR
                            code.
                        </p>
                    </div>

                    <button
                        on:click={scanQr}
                        class="w-full bg-gradient-to-r from-primary-600 to-indigo-600 text-white font-bold py-4 px-6 rounded-2xl shadow-xl shadow-primary-200/50 flex items-center justify-center transform transition-all hover:scale-[1.02] active:scale-[0.98] group"
                    >
                        <div
                            class="bg-white/20 p-2 rounded-lg mr-3 group-hover:bg-white/30 transition-colors"
                        >
                            <svg
                                xmlns="http://www.w3.org/2000/svg"
                                class="h-6 w-6 text-white"
                                fill="none"
                                viewBox="0 0 24 24"
                                stroke="currentColor"
                                stroke-width="2"
                            >
                                <path
                                    stroke-linecap="round"
                                    stroke-linejoin="round"
                                    d="M12 4v1m6 11h2m-6 0h-2v4m0-11v3m0 0h.01M12 12h4.01M16 20h4M4 12h4m12 0h.01M5 8h2a1 1 0 001-1V5a1 1 0 00-1-1H5a1 1 0 00-1 1v2a1 1 0 001 1zm12 0h2a1 1 0 001-1V5a1 1 0 00-1-1h-2a1 1 0 00-1 1v2a1 1 0 001 1zM5 20h2a1 1 0 001-1v-2a1 1 0 00-1-1H5a1 1 0 00-1 1v2a1 1 0 001 1z"
                                />
                            </svg>
                        </div>
                        <span class="text-lg">Scan QR Code</span>
                    </button>

                    <p
                        class="text-center text-slate-400 text-xs mt-6 font-medium"
                    >
                        Power by Alipay Mini Program
                    </p>
                </div>
            {/if}
        </div>
    </div>
</div>
