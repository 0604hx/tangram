const navigateToInterceptor = {
    invoke({ url }) {
        return true
    },
};

export const routeInterceptor = {
    install() {
        uni.addInterceptor('navigateTo', navigateToInterceptor);
        uni.addInterceptor('reLaunch', navigateToInterceptor);
        uni.addInterceptor('redirectTo', navigateToInterceptor);
    },
};
