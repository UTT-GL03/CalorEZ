module.exports = async (page) => {
    await page.goto('/recettes');
    await page.waitForSelector('main a.tuile[href^="/recettes/"]');
    await page.scrollByDistance(700);
    await page.waitForNetworkIdle();
};
