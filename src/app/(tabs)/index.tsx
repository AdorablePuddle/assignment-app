import { ImageBackground, Pressable, StyleSheet, Text, ToastAndroid, useColorScheme, View } from "react-native";

import { LinearGradient } from "expo-linear-gradient";
import * as Notification from "expo-notifications";
import * as SecureStore from "expo-secure-store";

import { useEffect, useState } from "react";
import { DarkMode, DarkModePalette } from "../stylesheet/dark";
import { LightMode, LightModePalette } from "../stylesheet/light";

import {
	isStepCountingSupported,
	startStepCounterUpdate,
	stopStepCounterUpdate
} from "@dongminyu/react-native-step-counter";

import { collection, doc, FieldValue, getFirestore, setDoc } from "@react-native-firebase/firestore";

import { getAuth } from "@react-native-firebase/auth";
import { useFocusEffect } from "expo-router";

Notification.setNotificationHandler({
	handleNotification: async () => ({
		shouldPlaySound : true,
		shouldSetBadge : false,
		shouldShowBanner : true,
		shouldShowList : true
	}),
});

export default function Home() {
	// Variables
	const [isRecording, setIsRecording] = useState(false);
	const [stepCounter, setStepCounter] = useState(0);
	const [startTime, setStartTime] = useState(0);
	const [previousTime, setPreviousTime] = useState(0);
	const [personalGoal, setPersonalGoal] = useState(0);
	const [notifiedGoal, setNotifiedGoal] = useState(true);

	const auth = getAuth();
	const user = auth.currentUser;

	// Defining images and appearances
	const ColorScheme = (useColorScheme() === "dark")? DarkMode : LightMode;
	const ColorPalette = (useColorScheme() === "dark")? DarkModePalette : LightModePalette;

	const DistanceImage = require("../assets/images/distance_light.png");

	// Functionality

	// Push Notification

	// Notification Permission
	useEffect(() => {
		const requestPermission = async () => {
			const { status } = await Notification.getPermissionsAsync();

			if (status !== "granted") {
				await Notification.requestPermissionsAsync();
			}
		}
		requestPermission();
	});

	// On goal reached, call notification
	useEffect(() => {
		const triggerNotification = async () => {
			await Notification.scheduleNotificationAsync({
				content : {
					title: "Goal achieved!",
					body: `You have reached your goal of ${personalGoal} steps!`,
				},
				trigger : null,
			});
		};

		if (personalGoal > 0 && stepCounter >= personalGoal && !notifiedGoal) {
			setNotifiedGoal(true);
			triggerNotification();
		}
	}, [stepCounter, personalGoal, notifiedGoal])

	// Load step goal on screen load
	useFocusEffect(() => {
		const goal = SecureStore.getItem("stepGoal");
		if (goal) {
			setPersonalGoal(Number(goal));
		}
	});

	// Step Tracking
	const recordButton = async () => {
		// Step Tracking Logic
		if (!isRecording === true) {
			const status = await isStepCountingSupported();
			setStartTime(Date.now());
			setStepCounter(0);
			setNotifiedGoal(false);

			if (status.supported && status.granted) {
				startStepCounterUpdate(new Date(), (data) => {
					setStepCounter(data.steps);
				});
			}
		} else {
			stopStepCounterUpdate();
			const currentTime = Date.now();
			setPreviousTime(currentTime - startTime);

			// Save data:
			saveData(currentTime - startTime);
		}
		setIsRecording(!isRecording);
	}

	// Saving data
	const saveData = async (duration : number) => {
		if (user == null) {
			console.log("User is null. Cannot save data.");
			return;
		}
		try {
			const rid = startTime.toString(); // rid == Run ID
			
			const database = getFirestore();
			const docRef = doc(collection(doc(collection(database, "users"), user.uid), "activities"), rid);
			await setDoc(docRef, {
				startTime : startTime,
				stepsCount : stepCounter,
				timeTaken : duration,

				// Logged time for Debugging:
				loggedTime : FieldValue.serverTimestamp()
			}, {merge : true})

			ToastAndroid.showWithGravity(
				"Data saved!",
				ToastAndroid.SHORT,
				ToastAndroid.BOTTOM,
			)
			console.log("Data saved for user " + user.uid);
		} catch (error : any) {
			console.error(error)
		}
		
	}

	const gatTimeString = (ms : number) : string => {
		const miliseconds = ms % 1000;
		const totalSeconds = Math.floor(ms / 1000);
		const seconds = totalSeconds % 60;
		const totalMinutes = Math.floor(totalSeconds / 60);
		const minutes = totalMinutes % 60;
		const hours = Math.floor(totalMinutes / 60);
		return `${hours}:${(minutes < 10)? "0" : ""}${minutes}:${(seconds < 10)? "0" : ""}${seconds}.${(miliseconds < 10)? "00" : ((miliseconds < 100)? "0" : "")}${miliseconds}`;
	}

	return (
		<View
			style = {ColorScheme.main}
		>
			<LinearGradient
				colors = {[
					ColorPalette.accent,
					ColorPalette.vignette,
				]}
				style = {HomeStyleSheet.container}
			>
				<Text style = {[ColorScheme.title, HomeStyleSheet.title]}>Steps</Text>
				<ImageBackground
					source = {DistanceImage}
					resizeMode = "stretch"
					style = {HomeStyleSheet.image}
				>
					<Text testID = "step_counter" style = {[ColorScheme.content, HomeStyleSheet.text]}>{stepCounter}</Text>
					{
						(personalGoal > 0)? <Text testID = "personal_goal" 
							style = {[
								ColorScheme.content, HomeStyleSheet.goal_text,
								{
									color : (stepCounter < personalGoal)? ColorPalette.text : ColorPalette.color1,
								}
							]}>Goal: {personalGoal}</Text> : <></>
					}
				</ImageBackground>
				<Text style = {[
					HomeStyleSheet.timer_text,
					{
						color : ColorPalette.color1,
					}
				]}>
					Previous Time: {gatTimeString(previousTime)}
				</Text>
				<Pressable
					onPress = {recordButton}
					style = {({pressed}) => [
						HomeStyleSheet.button,
						{
							borderColor : ColorPalette.white,
							borderWidth: 5,
							backgroundColor : (pressed)? ColorPalette.color1 : ColorPalette.color2
						}
					]}
				>
					<Text style = {[HomeStyleSheet.button_text, {color : ColorPalette.white}]}>{(isRecording)? "Stop Recording" : "Start Recording"}</Text>
				</Pressable>
			</LinearGradient>
		</View>
		
	);
}

const HomeStyleSheet = StyleSheet.create({
	container : {
		flex : 1,
		flexDirection : "column",
		alignItems : "center",
	},
	top_logo : {
		resizeMode : "stretch",
		width : "130%",
		height : "15%",
	},
	image : {
		justifyContent : "center",
		alignItems : "center",
		width : 400,
		height : 200
	},
	title : {
		fontWeight : "bold",
	},
	text : {
		textAlign : "center",
	},
	goal_text : {
		textAlign : "center",
		fontSize : 20,
	},
	timer_text : {
		textAlign : "center",
		fontSize : 20,
		paddingBottom : 15,
	},
	button : {
		paddingVertical : 10,
		width : 200,
		borderRadius : 10,
	},
	button_text : {
		fontSize : 20,
		textAlign : "center",
	}
});