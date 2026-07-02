import { StyleSheet, useColorScheme, View } from "react-native";

import { LinearGradient } from "expo-linear-gradient";

import { useEffect } from "react";
import { useCameraPermission, useFrameOutput } from 'react-native-vision-camera';
import { DarkMode, DarkModePalette } from "../stylesheet/dark";
import { LightMode, LightModePalette } from "../stylesheet/light";

export default function Heartrate() {
    // Variable
    const { hasPermission, requestPermission } = useCameraPermission();
    
    // Palette
	const ColorScheme = (useColorScheme() === "dark")? DarkMode : LightMode;
	const ColorPalette = (useColorScheme() === "dark")? DarkModePalette : LightModePalette;

    // Permission:
    useEffect(() => {
        if (!hasPermission) requestPermission();
    }, [hasPermission, requestPermission])

    const frameOutput = useFrameOutput({
        onFrame(frame) {
            'worklet'
        }
    })

    return (
        <View
            style = {ColorScheme.main}
        >
            <LinearGradient
                colors = {[
                    ColorPalette.accent,
                    ColorPalette.vignette,
                ]}
                style = {HeartrateStyleSheet.container}
            >
                
            </LinearGradient>
        </View>
    );
}

const HeartrateStyleSheet = StyleSheet.create({
	container : {
		flex : 1,
		flexDirection : "column",
		alignItems : "center",
	},
	title : {
		fontWeight : "bold",
	},
	text : {
		textAlign : "center",
	},
});