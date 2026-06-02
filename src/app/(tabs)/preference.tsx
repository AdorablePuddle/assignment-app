import * as SecureStore from 'expo-secure-store';
import { ActivityIndicator, Alert, Appearance, Pressable, ScrollView, StyleSheet, Switch, Text, TextInput, ToastAndroid, useColorScheme, View } from "react-native";

import { deleteUser, EmailAuthProvider, getAuth, reauthenticateWithCredential, signOut } from '@react-native-firebase/auth';
import { LinearGradient } from "expo-linear-gradient";

import { collection, deleteDoc, doc, getDocs, getFirestore, writeBatch } from '@react-native-firebase/firestore';
import { useEffect, useState } from 'react';
import { DarkMode, DarkModePalette } from "../stylesheet/dark";
import { LightMode, LightModePalette } from "../stylesheet/light";

function setAppearance(appearance : string) {
	SecureStore.setItem("appearance", appearance);
}

function setStepGoal(stepGoal : number) {
	SecureStore.setItem("stepGoal", stepGoal.toString());
	ToastAndroid.showWithGravity(
		"Goal set.",
		ToastAndroid.SHORT,
		ToastAndroid.CENTER
	);

}

export default function Preference() {
	// Variables
	const [loading, setLoading] = useState(false);
	const [darkModeToggle, setDarkModeToggle] = useState(Appearance.getColorScheme());
	const [personalGoal, setPersonalGoal] = useState("");

	const storedColorScheme = useColorScheme();
	const isDarkMode = storedColorScheme === "dark";

	const auth = getAuth();
	const user = auth.currentUser;

	// Defining images and appearances
	const ColorScheme = (isDarkMode)? DarkMode : LightMode;
	const ColorPalette = (isDarkMode)? DarkModePalette : LightModePalette;


	useEffect(() => {
		Appearance.addChangeListener(({colorScheme}) => setDarkModeToggle(colorScheme));
	}, []);

	// Functionality:

	const toggleDarkMode = (value : boolean) => {
		const newColorScheme = (value)? "dark" : "light";
		Appearance.setColorScheme(newColorScheme);
		setAppearance(newColorScheme);

		setDarkModeToggle(newColorScheme);
	}

	const setGoal = () => {
		if (personalGoal === "") {
			ToastAndroid.showWithGravity(
				"Goal cannot be empty.",
				ToastAndroid.SHORT,
				ToastAndroid.CENTER
			);
			return;
		}
		const StepGoal = Number(personalGoal)
		if (isNaN(StepGoal)) {
			ToastAndroid.showWithGravity(
				"Goal must be a number.",
				ToastAndroid.SHORT,
				ToastAndroid.CENTER
			);
			return;
		}
		if (!Number.isInteger(StepGoal)) {
			ToastAndroid.showWithGravity(
				"Goal must be an integer.",
				ToastAndroid.SHORT,
				ToastAndroid.CENTER
			);
			return;
		}
		setStepGoal(StepGoal);
	}

	// Logging out
	const loggingOut = async () => {
		try {
			await signOut(auth);

		} catch (error : any) {
			console.error(error)
		}
	}

	// Deleting account
	const deleteAccountConfirmation = () => {
		Alert.alert(
			"Deleting Account",
			"This action cannot be undone. None of your user data will be saved.",
			[
				{text : "Cancel", style: "cancel"},
				{text : "Proceed", style: "destructive", onPress: () => deleteAccount()}
			]
		)
	}

	const deleteUserData = async (uid: string) => {
		console.log("Deleting data for user: ", uid);
		// Wiping data recursively:
		const db = getFirestore();
		const collectionRef = collection(db, `users/${uid}/activities`);
		const snapshot = await getDocs(collectionRef);

		const batch = writeBatch(db);

		snapshot.forEach((document) => {
			batch.delete(document.ref);
		})

		if (!snapshot.empty) {
			await batch.commit();
			console.log(`Deleted ${snapshot.size} logs.`);
		}

		// Wiping total data:
		const docRef = doc(db, `user/${uid}`);
		await deleteDoc(docRef);
		console.log("Finish data removal");
	}

	const deleteAccount = async (retryPassword?: string) => {
		if (!user) return;

		try {
			if (retryPassword && user.email) {
				const credential = EmailAuthProvider.credential(user.email, retryPassword);
				await reauthenticateWithCredential(user, credential);
			}

			await deleteUserData(user.uid);

			await deleteUser(user);
		} catch (error : any) {	
			console.log("   Error code: " + error.code);
			console.log("Error message: " + error.message);

			if (error.code === "auth/requires-recent-login") {
				console.log("Prompting...");
				Alert.alert(
					"Error",
					"For security reason, please log out and log back in before deleting account."
				);
			} else if (error.code === "auth/wrong-password") {
				Alert.alert("Error", "Incorrect password.");
				console.error("Account deletion voided.");
			} else {
				Alert.alert("Error", "Unknown error occurred.");
				console.error("Account deletion voided.");
			}
		} finally {
			setLoading(false);
		}
	}

	return (
		<View style = {ColorScheme.main}>
			<LinearGradient
				colors = {[
					ColorPalette.accent,
					ColorPalette.vignette,
				]}
				style = {PreferenceStyleSheet.container}
			>
				<ScrollView style = {PreferenceStyleSheet.setting_view}>
					{
						// Each view is a section of the setting.
					}
					<Text style = {[PreferenceStyleSheet.setting_title, {color : ColorPalette.color1}]}>
						Appearance
					</Text>
					<View style = {PreferenceStyleSheet.setting_options}>
						<View style = {PreferenceStyleSheet.setting_box}>
							<Text style = {[PreferenceStyleSheet.setting_text, {color : ColorPalette.color1}]}>Dark Mode</Text>
							<Switch 
								trackColor = {{false : ColorPalette.white, true : ColorPalette.color2}}
								thumbColor = {ColorPalette.color1}
								onValueChange = {toggleDarkMode}
								value = {(darkModeToggle === "dark")? true : false}
								disabled = {loading}
								testID = "dark_mode_toggle"
							/>
						</View>
					</View>

					<Text style = {[PreferenceStyleSheet.setting_title, {color : ColorPalette.color1}]}>
						Personal
					</Text>
					<View style = {PreferenceStyleSheet.setting_options}>
						<View style = {PreferenceStyleSheet.setting_box}>
							<Text style = {[PreferenceStyleSheet.setting_text, {color : ColorPalette.color1}]}>Step Goal</Text>
							<TextInput 
								style = {[
									PreferenceStyleSheet.setting_input_text,
									{
										color : ColorPalette.text,
									}
								]}
								keyboardType = "numeric"
								onChangeText = {setPersonalGoal}
								value = {personalGoal}
							/>
							<Pressable
								style = {({pressed}) => [
									{
										borderColor : ColorPalette.white,
										borderWidth: 2,
										backgroundColor : (pressed)? ColorPalette.color1 : ColorPalette.color2
									},
									PreferenceStyleSheet.setting_button_box,
								]}
								onPress = {setGoal}
							>
								<Text
									style = {[
										PreferenceStyleSheet.setting_text,
										{
											color : ColorPalette.white,
										}
									]}
								>
									Set
								</Text>

							</Pressable>
						</View>
					</View>

					<Text style = {[PreferenceStyleSheet.setting_title, {color : ColorPalette.color1}]}>
						Account
					</Text>
					<View style = {[
						PreferenceStyleSheet.setting_options,
						{
							borderWidth : 0,
						}
					]}>
						<Pressable
							style = {({pressed}) => [
								{
									borderColor : ColorPalette.white,
									borderWidth: 2,
									backgroundColor : (pressed)? ColorPalette.color1 : ColorPalette.color2
								},
								PreferenceStyleSheet.setting_button_box,
							]}
							disabled = {loading}
							testID = "log_out_button"
						>
							<Text
								style = {[
									PreferenceStyleSheet.setting_text,
									{
										color : ColorPalette.white,
									}
								]}
								onPress = {loggingOut}
							>
								Log out
							</Text>
						</Pressable>
						{
							(user?.isAnonymous)? <></> : (
								<Pressable
									disabled = {loading}
								>
									<Text
										style = {[
											PreferenceStyleSheet.setting_text,
											{
												color : ColorPalette.warning,
											}
										]}
										onPress = {deleteAccountConfirmation}
									>
										Delete Account
									</Text>
								</Pressable>
							)
						}
						<ActivityIndicator size = "large" color = {ColorPalette.color1} animating = {loading}/>
					</View>
				</ScrollView>
			</LinearGradient>
		</View>
	);
}

const PreferenceStyleSheet = StyleSheet.create({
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
	setting_view : {
		flexDirection : "column",
		width : "100%",
		paddingHorizontal : 10,
	},
	setting_title : {
		fontSize : 35,
		fontWeight : "bold",
	},
	setting_options : {
		flexDirection : "column",
		borderColor : "#ffffff",
		borderWidth : 1,
		borderRadius : 3,
		paddingVertical : 5,
		marginVertical : 5,
	},
	setting_box : {
		flexDirection : "row",
		justifyContent : "space-around",
		alignItems : "center",
	},
	setting_text : {
		fontSize : 20,
		textAlign : "center",
	},
	setting_input_text : {
		fontSize : 20,
		textAlign : "left",
		borderWidth : 1,
		width : 100
	},
	setting_button_box : {
		paddingVertical : 10,
		paddingHorizontal : 30,
		margin : 5,
	}
});