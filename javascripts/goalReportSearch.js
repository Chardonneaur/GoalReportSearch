(function () {
    'use strict';

    var MAX_WAIT_MS = 10000;
    var POLL_INTERVAL_MS = 250;
    var waited = 0;

    function startWhenReady() {
        var interval = setInterval(function () {
            waited += POLL_INTERVAL_MS;

            if (typeof window.jQuery !== 'undefined' && window.CoreHome && window.CoreHome.MatomoUrl) {
                clearInterval(interval);
                boot(window.jQuery, window.CoreHome);
            } else if (waited >= MAX_WAIT_MS) {
                clearInterval(interval);
            }
        }, POLL_INTERVAL_MS);
    }

    function boot($, CoreHome) {
        var Matomo = CoreHome.Matomo || window.Matomo;
        var translate = CoreHome.translate || function (key) { return key; };
        var initializedObserver = null;

        function isManageGoalsPage() {
            var url = CoreHome.MatomoUrl.urlParsed && CoreHome.MatomoUrl.urlParsed.value;
            var hash = CoreHome.MatomoUrl.hashParsed && CoreHome.MatomoUrl.hashParsed.value;
            var subcategory = hash && hash.subcategory;

            if (subcategory === 'Goals_ManageGoals') {
                return true;
            }

            return !!(url && url.module === 'Goals' && (url.action === 'manage' || url.action === 'editGoals'));
        }

        function getGoalRows() {
            return $('.manageGoals table tbody tr[id]').filter(function () {
                var $row = $(this);
                return $.trim($row.find('td:nth-child(2)').text()).length > 0;
            });
        }

        function getGoalNameFromRow($row) {
            return $.trim($row.find('td:nth-child(2)').text() || '');
        }

        function ensureUi() {
            if (!isManageGoalsPage()) {
                teardownUi();
                return;
            }

            var $table = $('.manageGoals table').first();
            if (!$table.length) {
                return;
            }

            var $goalRows = getGoalRows();
            if (!$goalRows.length) {
                teardownUi();
                return;
            }

            var $existing = $('#goalReportSearch');
            if (!$existing.length) {
                var $toolbar = $('<div>', {
                    id: 'goalReportSearch',
                    class: 'goalReportSearch card'
                });

                var $inner = $('<div>', {
                    class: 'card-content'
                });

                var $label = $('<label>', {
                    for: 'goalReportSearchInput',
                    text: translate('GoalReportSearch_FilterLabel')
                });

                var $controls = $('<div>', {
                    class: 'goalReportSearchControls'
                });

                var $input = $('<input>', {
                    id: 'goalReportSearchInput',
                    type: 'search',
                    placeholder: translate('GoalReportSearch_FilterPlaceholder'),
                    'aria-label': translate('GoalReportSearch_FilterLabel')
                });

                var $clear = $('<button>', {
                    id: 'goalReportSearchClear',
                    class: 'btn btn-flat',
                    type: 'button',
                    text: translate('General_Clear')
                });

                var $empty = $('<div>', {
                    id: 'goalReportSearchEmpty',
                    class: 'alert alert-info',
                    text: translate('GoalReportSearch_NoMatches')
                }).hide();

                $controls.append($input, $clear);
                $inner.append($label, $controls, $empty);
                $toolbar.append($inner);
                $table.before($toolbar);

                $input.on('input', applyFilter);
                $clear.on('click', function () {
                    $input.val('');
                    applyFilter();
                    $input.trigger('focus');
                });
            }

            applyFilter();
        }

        function applyFilter() {
            var $search = $('#goalReportSearchInput');
            var $empty = $('#goalReportSearchEmpty');
            if (!$search.length) {
                return;
            }

            var query = String($search.val() || '').toLowerCase();
            var matches = 0;

            getGoalRows().each(function () {
                var $row = $(this);
                var goalName = getGoalNameFromRow($row).toLowerCase();
                var isMatch = !query || goalName.indexOf(query) !== -1;

                $row.toggle(isMatch);
                if (isMatch) {
                    matches += 1;
                }
            });

            $empty.toggle(!!query && matches === 0);
        }

        function teardownUi() {
            $('#goalReportSearch').remove();
            getGoalRows().show();
        }

        function installObserver() {
            if (initializedObserver) {
                initializedObserver.disconnect();
            }

            initializedObserver = new MutationObserver(function () {
                ensureUi();
            });

            initializedObserver.observe(document.body, {
                childList: true,
                subtree: true
            });
        }

        installObserver();
        ensureUi();

        if (Matomo && Matomo.on) {
            Matomo.on('matomoPageChange', function () {
                window.setTimeout(ensureUi, 0);
            });
            Matomo.on('widget:loaded', function () {
                window.setTimeout(ensureUi, 0);
            });
        }
    }

    startWhenReady();
}());
