
module.exports = {
    getMaxID: function (data) {
        if (!data || data.length === 0) {
            return 0;
        }
        let ids = data.map(e => {
            return parseInt(e.id) || 0;
        })
        return Math.max(...ids);
    }
}