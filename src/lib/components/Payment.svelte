<script>
    import { attendance } from "../stores/attendance";
    import { auth } from "../stores/auth";
    import { api } from "../utils/api";
    import { alipay } from "../utils/alipay";
    import { createEventDispatcher } from "svelte";

    const dispatch = createEventDispatcher();

    let loading = false;
    let paymentSuccess = false;

    // Simulation of Penalty Amount
    const PENALTY_AMOUNT = "50.00";

    async function processPayment() {
        loading = true;
        try {
            // 1. Get Payment URL/OrderStr from Backend
            const { paymentUrl } = await api.getPaymentUrl($auth.token);
            console.log("Mock Payment Param:", paymentUrl);

            // 2. Execute Payment via Bridge
            const result = await alipay.tradePay(paymentUrl);

            // 3. Verify Result (9000 is Alipay Success)
            if (result.resultCode === "9000") {
                attendance.markPaid();
                paymentSuccess = true;
                setTimeout(() => {
                    dispatch("navigate", "home");
                }, 2000);
            } else {
                alert("Payment Cancelled or Failed");
            }
        } catch (error) {
            console.error("Payment Error", error);
            alert("Error processing payment");
        } finally {
            loading = false;
        }
    }
</script>

<div class="min-h-screen bg-slate-50 flex flex-col">
    <!-- Header -->
    <div class="bg-white p-6 shadow-sm z-10">
        <div class="flex items-center">
            <button
                on:click={() => dispatch("navigate", "home")}
                aria-label="Back"
                class="mr-4 p-2 rounded-xl hover:bg-slate-100 text-slate-500 transition-colors"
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
                Late Penalty
            </h1>
        </div>
    </div>

    <div
        class="flex-1 flex flex-col justify-center items-center p-6 bg-slate-50/50"
    >
        {#if paymentSuccess}
            <div
                class="text-center animate-bounce-in bg-white p-10 rounded-3xl shadow-xl shadow-green-100 border border-green-50 max-w-sm w-full mx-auto"
            >
                <div
                    class="h-24 w-24 bg-green-50 rounded-full flex items-center justify-center mx-auto mb-6 ring-4 ring-green-50/50"
                >
                    <svg
                        xmlns="http://www.w3.org/2000/svg"
                        class="h-12 w-12 text-green-500"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                        stroke-width="2.5"
                    >
                        <path
                            stroke-linecap="round"
                            stroke-linejoin="round"
                            d="M5 13l4 4L19 7"
                        />
                    </svg>
                </div>
                <h2 class="text-2xl font-bold text-slate-800">
                    Payment Successful!
                </h2>
                <div class="mt-4 p-4 bg-slate-50 rounded-xl">
                    <p
                        class="text-xs text-slate-400 uppercase tracking-wide font-semibold"
                    >
                        Transaction ID
                    </p>
                    <p class="font-mono text-sm text-slate-600 mt-1">
                        TX-{Math.random()
                            .toString(36)
                            .substr(2, 9)
                            .toUpperCase()}
                    </p>
                </div>
                <p class="text-slate-400 mt-6 text-sm font-medium">
                    Redirecting to Dashboard...
                </p>
            </div>
        {:else}
            <!-- Bill Card (Receipt Style) -->
            <div
                class="bg-white w-full shadow-2xl shadow-slate-200 rounded-3xl overflow-hidden mb-8 max-w-sm relative"
            >
                <!-- Receipt Top Decoration -->
                <div
                    class="h-2 bg-gradient-to-r from-rose-500 to-orange-500"
                ></div>

                <div class="p-8">
                    <div
                        class="text-center pb-8 border-b-2 border-dashed border-slate-100 mb-8 relative"
                    >
                        <div
                            class="absolute -left-12 -bottom-3 w-6 h-6 bg-slate-50 rounded-full"
                        ></div>
                        <div
                            class="absolute -right-12 -bottom-3 w-6 h-6 bg-slate-50 rounded-full"
                        ></div>

                        <p
                            class="text-slate-400 text-xs uppercase tracking-widest font-bold mb-2"
                        >
                            Total Amount Due
                        </p>
                        <h2
                            class="text-5xl font-extrabold text-slate-900 tracking-tight"
                        >
                            <span class="text-2xl align-top mr-1 opacity-50"
                                >¥</span
                            >{PENALTY_AMOUNT}
                        </h2>
                    </div>

                    <div class="space-y-4">
                        <div
                            class="flex justify-between text-base items-center"
                        >
                            <span class="text-slate-500">Reason</span>
                            <span
                                class="font-bold text-rose-600 bg-rose-50 px-2 py-1 rounded-lg text-sm"
                                >Late Check-in</span
                            >
                        </div>
                        <div
                            class="flex justify-between text-base items-center"
                        >
                            <span class="text-slate-500">Date</span>
                            <span class="font-medium text-slate-800"
                                >{new Date().toLocaleDateString()}</span
                            >
                        </div>
                        <div
                            class="flex justify-between text-base items-center"
                        >
                            <span class="text-slate-500">Employee</span>
                            <span class="font-medium text-slate-800"
                                >Outhman</span
                            >
                        </div>
                    </div>
                </div>
                <div
                    class="bg-slate-50 p-4 text-center text-xs text-slate-400 font-medium"
                >
                    Please pay immediately to avoid account suspension.
                </div>
            </div>

            <button
                on:click={processPayment}
                disabled={loading}
                class="w-full max-w-sm bg-slate-900 hover:bg-slate-800 text-white py-4 px-6 rounded-2xl font-bold text-lg shadow-xl shadow-slate-900/20 active:scale-[0.98] transition-all flex items-center justify-center group"
            >
                {#if loading}
                    <svg
                        class="animate-spin -ml-1 mr-3 h-5 w-5 text-white"
                        xmlns="http://www.w3.org/2000/svg"
                        fill="none"
                        viewBox="0 0 24 24"
                    >
                        <circle
                            class="opacity-25"
                            cx="12"
                            cy="12"
                            r="10"
                            stroke="currentColor"
                            stroke-width="4"
                        ></circle>
                        <path
                            class="opacity-75"
                            fill="currentColor"
                            d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                        ></path>
                    </svg>
                    Processing...
                {:else}
                    <span class="mr-2">Pay via Alipay</span>
                    <svg
                        xmlns="http://www.w3.org/2000/svg"
                        class="h-5 w-5 group-hover:translate-x-1 transition-transform"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                        stroke-width="2"
                    >
                        <path
                            stroke-linecap="round"
                            stroke-linejoin="round"
                            d="M14 5l7 7m0 0l-7 7m7-7H3"
                        />
                    </svg>
                {/if}
            </button>
        {/if}
    </div>
</div>
