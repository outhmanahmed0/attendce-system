<script>
    import { auth } from '../stores/auth';
    import { alipay } from '../utils/alipay';
    import { api } from '../utils/api';

    // Handle Login Process
    async function handleLogin() {
        auth.loginStart();
        try {
            // 1. Get Auth Code from Alipay Bridge (or Mock)
            const { authCode } = await alipay.getAuthCode();
            console.log("Auth Code:", authCode);
            
            // 2. Send Code to Backend to verify and get Token
            const data = await api.authWithSuperQi(authCode);
            console.log("Login Success:", data);

            // 3. Update Store
            auth.loginSuccess(data.userId, data.token);

        } catch (error) {
            console.error("Login Failed:", error);
            auth.loginFailure(error.message);
            // Optional: Show alert
            alert("Login Failed: " + error.message);
        }
    }
</script>

<div class="flex flex-col items-center justify-center min-h-screen bg-gradient-to-br from-blue-500 to-indigo-600 p-6 text-white">
    <div class="mb-10 text-center">
        <h1 class="text-4xl font-bold mb-2">Smart Attendance</h1>
        <p class="text-blue-100">Alipay Mini Program Demo</p>
    </div>

    <!-- Login Card -->
    <div class="w-full max-w-sm bg-white rounded-2xl shadow-xl p-8 text-gray-800">
        <div class="text-center mb-8">
            <div class="bg-blue-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                <svg xmlns="http://www.w3.org/2000/svg" class="h-8 w-8 text-blue-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 16l-4-4m0 0l4-4m-4 4h14m-5 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h7a3 3 0 013 3v1" />
                </svg>
            </div>
            <h2 class="text-2xl font-bold">Welcome Back</h2>
            <p class="text-gray-500 mt-2">Please login to continue</p>
        </div>

        <button 
            on:click={handleLogin}
            disabled={$auth.loading}
            class="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-4 rounded-xl shadow-lg transition duration-200 transform hover:scale-[1.02] flex items-center justify-center disabled:opacity-50 disabled:cursor-not-allowed"
        >
            {#if $auth.loading}
                <svg class="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                    <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                Logging in...
            {:else}
                Login with Alipay
            {/if}
        </button>
        
         {#if $auth.error}
            <p class="mt-4 text-red-500 text-center text-sm">{$auth.error}</p>
        {/if}
    </div>
    
    <p class="mt-8 text-blue-200 text-sm opacity-70">Powered by Hylid Bridge</p>
</div>
