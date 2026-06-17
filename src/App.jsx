import { useEffect, useState } from 'react'
import { kf } from './sdk/wrapper.jsx'
import { DynamicForm } from './components/DynamicForm.jsx'

function App() {
    const [params, setParams] = useState({})

    useEffect(() => {
        if (kf) {
            console.info('SDK is ready to use in App component')

            function onParamsChange(data) {
                console.info('Mapped data changes', data)
                setParams(data)
                // Your logic goes here
            }
            kf.context.watchParams(onParamsChange)
        }
    }, [kf])

    return (
        <div className="rootDiv">
            {/* This is a default placeholder component, 
					remove this and add your own component */}
            {/* <CustomForm /> */}
            {params.formID && (
                <DynamicForm
                    flowType="dataform"
                    // flowId={params.formID || 'Test_All_Fields_A00'}
                    flowId={params.formID}
                    // formInstanceId={params.itemID || "PkD_YlNlwWEB"}
                    formInstanceId={params.itemID}
                    // Initial layout; the in-app switcher takes over after that.
                    // 'classic' | 'stepper' | 'tabs' | 'accordion' | 'sidebar'.
                    variant={params.variant || 'classic'}
                />
            )}
            {/* <DefaultLandingComponent /> */}
        </div>
    )
}

export default App
