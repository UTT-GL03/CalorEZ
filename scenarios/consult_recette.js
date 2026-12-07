module.exports = async (page) => {
    await page.goto('/recettes/recette-29b3ce23-0c86-439a-85e7-a022ba8c8f3d');
    await page.waitForSelector('main article ol');
    await page.scrollToEnd();
    await page.waitForNetworkIdle();
};
