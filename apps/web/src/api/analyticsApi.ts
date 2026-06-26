const analyticsData = {
    // add analytics response shape here
};

export async function getAnalytics() {
    await new Promise(resolve => setTimeout(resolve, 800));

    return analyticsData;
}