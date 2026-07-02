import { StyleSheet, useColorScheme, View } from "react-native";

import { LinearGradient } from "expo-linear-gradient";

import { useCallback, useEffect, useState } from "react";
import { Camera, useCameraDevice, useCameraPermission, useFrameOutput } from 'react-native-vision-camera';
import { DarkMode, DarkModePalette } from "../stylesheet/dark";
import { LightMode, LightModePalette } from "../stylesheet/light";

export default function Heartrate() {
	// Variable
	const { hasPermission, requestPermission } = useCameraPermission();
	const [ isMeasuring, setIsMeasuring ] = useState(false);

	// Camera Variable
	// const camera = useRef<CameraRef>(null);
	const device = useCameraDevice('back');

	// console.log(device)
	
	// Palette
	const ColorScheme = (useColorScheme() === "dark")? DarkMode : LightMode;
	const ColorPalette = (useColorScheme() === "dark")? DarkModePalette : LightModePalette;

	// Permission:
	useEffect(() => {
		const requestPerms = async () => {
			if (!hasPermission) await requestPermission();
		}
		requestPerms();
	}, [hasPermission, requestPermission]);

	console.log(hasPermission);

	// Frame Processor
	const frameOutput = useFrameOutput({
		pixelFormat: 'native',
		onFrame: useCallback((frame) => {
			'worklet'
			try {

			} finally {
				frame.dispose();
			}
		}, [])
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
				<View style = {HeartrateStyleSheet.camera_view}>
					<Camera 
						style = {StyleSheet.absoluteFill}
						isActive = {isMeasuring}
						device = {device}
						outputs = {[frameOutput]}
					/>
				</View>
			</LinearGradient>
		</View>
	);
}

/*
	<Camera 
		style = {StyleSheet.absoluteFill}
		isActive = {isMeasuring}
		device = {device}
		outputs = {[frameOutput]}
	/>
*/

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
	camera_view : {
		top : 0,
		left : 0,
		width : "100%",
		height : "100%",
		opacity : 1,
	},
});