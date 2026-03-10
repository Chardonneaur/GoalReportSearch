<?php

namespace Piwik\Plugins\GoalReportSearch;

class GoalReportSearch extends \Piwik\Plugin
{
    public function registerEvents(): array
    {
        return [
            'AssetManager.getJavaScriptFiles' => 'getJsFiles',
            'AssetManager.getStylesheetFiles' => 'getStylesheetFiles',
            'Translate.getClientSideTranslationKeys' => 'getClientSideTranslationKeys',
        ];
    }

    public function getJsFiles(array &$jsFiles): void
    {
        $jsFiles[] = 'plugins/GoalReportSearch/javascripts/goalReportSearch.js';
    }

    public function getStylesheetFiles(array &$stylesheets): void
    {
        $stylesheets[] = 'plugins/GoalReportSearch/stylesheets/goalReportSearch.less';
    }

    public function getClientSideTranslationKeys(array &$translationKeys): void
    {
        $translationKeys[] = 'GoalReportSearch_FilterPlaceholder';
        $translationKeys[] = 'GoalReportSearch_FilterLabel';
        $translationKeys[] = 'GoalReportSearch_NoMatches';
        $translationKeys[] = 'General_Clear';
    }
}
