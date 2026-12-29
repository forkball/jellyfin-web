import React from 'react';
import { useSearchParams } from 'react-router-dom';

import layoutManager from 'components/layoutManager';
import HomePage from 'custom/home/HomePage';

import Home from '../home';

/** Uses the custom home page, except for TV mode and the favorites tab of the original one. */
const HomeSwitch = () => {
    const [ searchParams ] = useSearchParams();
    const isOriginal = layoutManager.tv || searchParams.get('tab') === '1';
    return isOriginal ? <Home /> : <HomePage />;
};

export default HomeSwitch;
