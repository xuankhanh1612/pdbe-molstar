import { Button } from 'molstar/lib/mol-plugin-ui/controls/common';
import { ViewportControls } from 'molstar/lib/mol-plugin-ui/viewport';
import { PluginCustomState } from '../plugin-custom-state';


export class PDBeViewportControls extends ViewportControls {
    render() {
        const customeState: any = this.plugin.customState;
        let showPDBeLink = false;
        let showControlToggle = true;
        let showControlInfo = true;
        if(customeState && customeState.initParams && customeState.initParams.moleculeId && customeState.initParams.pdbeLink) showPDBeLink = true;
        if(customeState && customeState.initParams && customeState.initParams.superposition) showPDBeLink = false;
        if(customeState && customeState.initParams && customeState.initParams.hideCanvasControls && customeState.initParams.hideCanvasControls.indexOf('controlToggle') > -1) showControlToggle = false;
        if(customeState && customeState.initParams && customeState.initParams.hideCanvasControls && customeState.initParams.hideCanvasControls.indexOf('controlInfo') > -1) showControlInfo = false;
        const bgColor = this.isBlack(customeState) ? '#fff' : '#555';
        const pdbeLink: any = {
            parentStyle: { width: 'auto' },
            containerStyle: { position:'absolute', right: '10px', top: '10px' },
            style: { display: 'inline-block', fontSize: '14px', color: bgColor, borderBottom: 'none', cursor: 'pointer', textDecoration: 'none' },
            pdbeImg: {
                src: 'https://www.ebi.ac.uk/pdbe/entry/static/images/logos/PDBe/logo_T_64.png',
                alt: 'PDBe logo',
                style: { height: '12px', width: '12px', border:0, position: 'absolute', margin: '4px 0 0 -13px' }
            }
        };
        let vwpBtnsTopMargin = { marginTop: '22px' };

        return <>
            {showPDBeLink &&
                <div className='msp-viewport-controls'>
                    <div className='msp-viewport-controls-buttons'>
                        <div className='pdbemolstar-pdbe-link-box'>
                            <div className='msp-semi-transparent-background' />
                            <a target='_blank' href={`https://pdbe.org/${initParams!.moleculeId}`} style={{ textDecoration: 'none', color: 'initial' }}>
                                <Button className='msp-btn-link-toggle-on pdbemolstar-pdbe-link' title='Go to PDBe Pages'>
                                    <div className='pdbemolstar-pdbe-logo'><PDBeLogo /></div>
                                    {initParams!.moleculeId}
                                </Button>
                            </a>
                        </div>
                    </div>
                    <div>
                        <div className='msp-semi-transparent-background' />
                        {this.icon(CameraOutlinedSvg, this.toggleScreenshotExpanded, 'Screenshot / State Snapshot', this.state.isScreenshotExpanded)}
                    </div>
                    <div>
                        <div className='msp-semi-transparent-background' />
                        {showControlToggle && this.icon(BuildOutlinedSvg, this.toggleControls, 'Toggle Controls Panel', this.plugin.layout.state.showControls)}
                        {this.plugin.config.get(PluginConfig.Viewport.ShowExpand) && this.icon(FullscreenSvg, this.toggleExpanded, 'Toggle Expanded Viewport', this.plugin.layout.state.isExpanded)}
                        {showControlInfo && this.icon(TuneSvg, this.toggleSettingsExpanded, 'Settings / Controls Info', this.state.isSettingsExpanded)}
                    </div>
                    {this.plugin.config.get(PluginConfig.Viewport.ShowSelectionMode) && <div>
                        <div className='msp-semi-transparent-background' />
                        <ToggleSelectionModeButton />
                    </div>}
                </div>
            }
            <div className={showPDBeLink ? 'pdbemolstar-viewport-controls-shifted' : 'pdbemolstar-viewport-controls-normal'}>
                {super.render()}
            </div>
        </>;
    }
}

function PDBeLogo({ className }: { className?: string }) {
    return <svg className={className} viewBox='0 0 300 300'>
        <path className='path-bg' fill='transparent' stroke='#E13D3D' strokeWidth='35' d='M 150 200 L 150 100 A 50 50 0 1 0 100 150 L 200 150 A 50 50 0 1 0 150 100 L 150 200 A 50 50 0 1 0 200 150 L 100 150 A 50 50 0 1 0 150 200 '></path>
        <path className='path-fg' fill='transparent' stroke='#72B260' strokeWidth='35' d='M 200 150 A 50 50 0 1 0 150 100 L 150 200 A 50 50 0 1 0 200 150 L 100 150 A 50 50 0 1 0 150 200 '></path>
    </svg>;
}
